import "server-only";
import pool from "./db";
import { migrate } from "./migrate";

let startupPromise: Promise<void> | null = null;

const processState = globalThis as typeof globalThis & { caseshelfJobsRecovered?: boolean; caseshelfImageRepairQueued?: boolean };

// Lazy import: the repair job awaits startup() itself.
function queueImageRepair() {
    if (processState.caseshelfImageRepairQueued) return;
    processState.caseshelfImageRepairQueued = true;
    setTimeout(() => {
        import("@/lib/job/repairImages")
            .then(({ queueImageRepair: queue }) => queue())
            .catch((error) => console.error("Couldn't queue the image repair:", error));
    }, 0);
}

async function recoverInterruptedJobs() {
    if (processState.caseshelfJobsRecovered) return;
    processState.caseshelfJobsRecovered = true;
    await pool.query(
        `UPDATE job_run SET status = 'failed', finished_at = now(), error = 'Interrupted by restart'
     WHERE status = 'running'`
    );
}

export function startup() {
    if (!startupPromise) {
        startupPromise = migrate()
            .then(recoverInterruptedJobs)
            .then(queueImageRepair)
            .catch((error) => {
                console.error("Startup migration failed:", error);
                startupPromise = null;
                throw error;
            });
    }
    return startupPromise;
}
