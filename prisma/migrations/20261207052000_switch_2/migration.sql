INSERT INTO "Platform" ("id", "slug", "name")
VALUES ('platform-switch-2', 'switch-2', 'Nintendo Switch 2')
ON CONFLICT ("slug") DO NOTHING;
