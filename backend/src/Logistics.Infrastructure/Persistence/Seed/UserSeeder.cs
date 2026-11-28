using Microsoft.Extensions.Configuration;
using Logistics.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Persistence.Seed;

public static class UserSeeder
{
    public static async Task SeedAsync(LogisticsDbContext context,IPasswordHasher<User> passwordHasher,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        var username = configuration["BootstrapAdmin:Username"];
        var email = configuration["BootstrapAdmin:Email"];
        var fullName = configuration["BootstrapAdmin:FullName"];
        var password = configuration["BootstrapAdmin:Password"];

        if (string.IsNullOrWhiteSpace(username) ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(fullName) ||
            string.IsNullOrWhiteSpace(password))
        {
            Console.WriteLine(
                "Bootstrap Admin skipped: configuration is incomplete.");

            return;
        }

        if (password.Length < 12)
        {
            throw new InvalidOperationException(
                "Bootstrap Admin password must contain at least 12 characters.");
        }

        var existingUser = await context.Users.FirstOrDefaultAsync(x => x.Username == username || x.Email == email,
                cancellationToken);

        if (existingUser != null)
        {
            // Jangan mengubah password atau role akun yang sudah ada.
            Console.WriteLine(
                "Bootstrap Admin skipped: username or email already exists.");

            return;
        }

        // Ambil role SUPER_ADMIN yang dibuat oleh RoleSeeder.
        var superAdminRole = await context.Roles
            .FirstOrDefaultAsync(
                x => x.Code == "SUPER_ADMIN" && x.IsActive,
                cancellationToken);

        if (superAdminRole == null)
        {
            throw new InvalidOperationException(
                "SUPER_ADMIN role not found. Run RoleSeeder first.");
        }

        // Buat user baru.
        var user = new User
        {
            Username = username.Trim(),
            Email = email.Trim(),
            FullName = fullName.Trim(),
            IsActive = true,
            FailedLoginAttempts = 0
        };

        // Hash password menggunakan ASP.NET Core Identity.
        user.PasswordHash = passwordHasher.HashPassword(
            user,
            password);

        await context.Users.AddAsync(user, cancellationToken);

        // Hubungkan user dengan role SUPER_ADMIN.
        var userRole = new UserRole
        {
            UserId = user.Id,
            RoleId = superAdminRole.Id,
            AssignedAt = DateTimeOffset.UtcNow
        };

        await context.UserRoles.AddAsync(
            userRole,
            cancellationToken);

        await context.SaveChangesAsync(cancellationToken);

        Console.WriteLine(
            "Bootstrap SUPER_ADMIN account created successfully.");
    }
}
