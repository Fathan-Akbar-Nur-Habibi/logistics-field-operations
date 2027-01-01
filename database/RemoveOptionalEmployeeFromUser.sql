START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231124956_RemoveOptionalEmployeeFromUser') THEN
    ALTER TABLE users DROP CONSTRAINT "FK_users_employees_EmployeeId";
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231124956_RemoveOptionalEmployeeFromUser') THEN
    DROP INDEX "IX_users_EmployeeId";
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231124956_RemoveOptionalEmployeeFromUser') THEN
    ALTER TABLE users DROP COLUMN "EmployeeId";
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231124956_RemoveOptionalEmployeeFromUser') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231124956_RemoveOptionalEmployeeFromUser', '10.0.14');
    END IF;
END $EF$;
COMMIT;

