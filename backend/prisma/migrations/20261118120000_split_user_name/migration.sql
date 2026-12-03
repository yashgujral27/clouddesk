-- Add first and last name columns while keeping the current name data.
ALTER TABLE "User" ADD COLUMN "firstName" TEXT;
ALTER TABLE "User" ADD COLUMN "lastName" TEXT;

-- Put the first word of the old name in firstName and the remaining words in lastName.
UPDATE "User"
SET
    "firstName" = split_part("name", ' ', 1),
    "lastName" = CASE
        WHEN position(' ' IN "name") > 0
            THEN substring("name" FROM position(' ' IN "name") + 1)
        ELSE ''
    END;

ALTER TABLE "User" ALTER COLUMN "firstName" SET NOT NULL;
ALTER TABLE "User" ALTER COLUMN "lastName" SET NOT NULL;
ALTER TABLE "User" DROP COLUMN "name";
