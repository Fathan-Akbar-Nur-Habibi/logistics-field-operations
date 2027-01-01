START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231121337_AddOptionalEmployeeToUser') THEN
    ALTER TABLE users ADD "EmployeeId" uuid;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231121337_AddOptionalEmployeeToUser') THEN
    CREATE UNIQUE INDEX "IX_users_EmployeeId" ON users ("EmployeeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231121337_AddOptionalEmployeeToUser') THEN
    ALTER TABLE users ADD CONSTRAINT "FK_users_employees_EmployeeId" FOREIGN KEY ("EmployeeId") REFERENCES employees ("Id") ON DELETE SET NULL;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261231121337_AddOptionalEmployeeToUser') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231121337_AddOptionalEmployeeToUser', '10.0.14');
    END IF;
END $EF$;
COMMIT;

