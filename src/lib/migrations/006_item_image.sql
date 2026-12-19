CREATE TYPE image_kind AS ENUM ('cover', 'backdrop');
CREATE TYPE image_source AS ENUM ('provider', 'upload');

CREATE TABLE item_image (
  id                 BIGSERIAL,
  collection_item_id BIGINT NOT NULL REFERENCES collection_item(id) ON DELETE CASCADE,
  kind               image_kind NOT NULL,
  source             image_source NOT NULL,
  file_hash          TEXT NOT NULL CHECK (file_hash ~ '^[0-9a-f]{64}$'),
  provider_path      TEXT,
  width              INTEGER NOT NULL CHECK (width > 0),
  height             INTEGER NOT NULL CHECK (height > 0),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE (collection_item_id, kind),
  CHECK ((source = 'provider') = (provider_path IS NOT NULL))
);

CREATE INDEX item_image_file_hash_idx ON item_image (file_hash);
CREATE INDEX item_image_provider_path_idx ON item_image (kind, provider_path) WHERE provider_path IS NOT NULL;

-- NULL = provider images still need fetching.
ALTER TABLE collection_item ADD COLUMN images_fetched_at TIMESTAMPTZ;
