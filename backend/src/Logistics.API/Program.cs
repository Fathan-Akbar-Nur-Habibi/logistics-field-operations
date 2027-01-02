using Microsoft.EntityFrameworkCore;
using Logistics.Application.Services.Auth;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Extensions.Options;
using Logistics.Domain.Entities;
using Logistics.API.Authorization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Logistics.API.Authentication;
using Logistics.API.Controllers;
using Logistics.Infrastructure.Persistence;
using Logistics.Infrastructure.Persistence.Seed;
using Microsoft.Extensions.DependencyInjection;
using Logistics.Application.Interfaces.Auth;
using Logistics.Infrastructure.Persistence.Repositories.Auth;
using Logistics.Application.Interfaces.Inventory;
using Logistics.Application.Services.Inventory;
using Logistics.Infrastructure.Persistence.Repositories.Inventory;
using Logistics.Application.Interfaces.Asset;
using Logistics.Infrastructure.Persistence.Repositories.Asset;
using Logistics.Application.Services.Asset;
using Logistics.Application.Interfaces.Maintenance;
using Logistics.Application.Services.Maintenance;
using Logistics.Infrastructure.Persistence.Repositories.Maintenance;
using Logistics.Application.Interfaces.Crew;
using Logistics.Application.Services.Crew;
using Logistics.Infrastructure.Persistence.Repositories.Crew;
using Logistics.Application.Interfaces.Logistics;
using Logistics.Application.Services.Logistics;
using Logistics.Infrastructure.Persistence.Repositories.Logistics;
using Logistics.Application.Interfaces.Users;
using Logistics.Application.Services.Users;
using Logistics.Infrastructure.Repositories.Users;
using Logistics.Application.Interfaces.Roles;
using Logistics.Application.Services.Roles;
using Logistics.Infrastructure.Repositories.Roles;
using Logistics.Application.Interfaces.Permissions;
using Logistics.Application.Services.Permissions;
using Logistics.Infrastructure.Repositories.Permissions;
using Logistics.Application.Interfaces.UserActivity;
using Logistics.Infrastructure.Repositories.UserActivity;
using Logistics.Application.Services.UserActivity;
using Logistics.API.Services.UserActivity;
using Logistics.Infrastructure.Persistence.Interceptors;

var builder = WebApplication.CreateBuilder(args);


// Add services to the container.

builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = Microsoft.OpenApi.SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = Microsoft.OpenApi.ParameterLocation.Header,
        Description = "Masukkan JWT Access Token."
    });

    options.AddSecurityRequirement(document =>
        new Microsoft.OpenApi.OpenApiSecurityRequirement
        {
            [new Microsoft.OpenApi.OpenApiSecuritySchemeReference("Bearer", document)] = []
        });
});
// USER ACTIVITY - CURRENT USER CONTEXT
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserContext,CurrentUserContext>();

// USER ACTIVITY - AUDIT LOG INTERCEPTOR
builder.Services.AddScoped<AuditLogInterceptor>();

// DATABASE CONTEXT
builder.Services.AddDbContext<LogisticsDbContext>(
    (serviceProvider, options) =>
    {
        options.UseNpgsql(
            builder.Configuration.GetConnectionString("DefaultConnection")
        );

        options.AddInterceptors(
            serviceProvider.GetRequiredService<AuditLogInterceptor>()
        );
    }
);
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IAuthRepository, AuthRepository>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services
    .AddOptions<JwtOptions>()
    .Bind(builder.Configuration.GetSection(JwtOptions.SectionName))
    .Validate(options =>
    {
        if (string.IsNullOrWhiteSpace(options.Secret) ||
            string.IsNullOrWhiteSpace(options.Issuer) ||
            string.IsNullOrWhiteSpace(options.Audience))
        {
            return false;
        }

        try
        {
            var key = Convert.FromBase64String(options.Secret);

            return key.Length >= 32 &&
                   options.AccessTokenExpirationMinutes > 0 &&
                   options.AccessTokenExpirationMinutes <= 1440;
        }
        catch (FormatException)
        {
            return false;
        }
    }, "JWT configuration is invalid. Check Secret, Issuer, Audience, and Expiration.")
    .ValidateOnStart();

// AUTHENTICATION - JWT BEARER
var jwtSettings = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
    ?? throw new InvalidOperationException("JWT configuration section is missing.");

var signingKey = new SymmetricSecurityKey(Convert.FromBase64String(jwtSettings.Secret));

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme =
            JwtBearerDefaults.AuthenticationScheme;

        options.DefaultChallengeScheme =
            JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();

        options.SaveToken = false;

        options.MapInboundClaims = false;

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtSettings.Issuer,

            ValidateAudience = true,
            ValidAudience = jwtSettings.Audience,

            ValidateIssuerSigningKey = true,
            IssuerSigningKey = signingKey,

            ValidateLifetime = true,
            RequireExpirationTime = true,

            ClockSkew = TimeSpan.FromSeconds(30),

            NameClaimType = "sub",
            RoleClaimType = "role"
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddSingleton<IAuthorizationPolicyProvider, PermissionPolicyProvider>();
builder.Services.AddScoped<IAuthorizationHandler, PermissionAuthorizationHandler>();
builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();
builder.Services.AddScoped<IInventoryService, InventoryService>();
builder.Services.AddScoped<IAssetRepository, AssetRepository>();
builder.Services.AddScoped<IAssetService, AssetService>();
// Maintenance
builder.Services.AddScoped<IMaintenanceRepository, MaintenanceRepository>();
builder.Services.AddScoped<IMaintenanceService, MaintenanceService>();
// Crew Management
builder.Services.AddScoped<ICrewRepository, CrewRepository>();
builder.Services.AddScoped<ICrewService, CrewService>();
builder.Services.AddScoped<IShiftRepository, ShiftRepository>();
builder.Services.AddScoped<IShiftService, ShiftService>();
// Crew Schedule
builder.Services.AddScoped<ICrewScheduleRepository, CrewScheduleRepository>();
builder.Services.AddScoped<ICrewScheduleService, CrewScheduleService>();
// Field Assignment
builder.Services.AddScoped<IFieldAssignmentRepository, FieldAssignmentRepository>();
builder.Services.AddScoped<IFieldAssignmentService, FieldAssignmentService>();
// Logistics
builder.Services.AddScoped<IShipmentRepository, ShipmentRepository>();
builder.Services.AddScoped<IShipmentService, ShipmentService>();
builder.Services.AddScoped<IMaterialRequestRepository, MaterialRequestRepository>();
builder.Services.AddScoped<IMaterialRequestService, MaterialRequestService>();
// User Management
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IUserService, UserService>();
// Role Management
builder.Services.AddScoped<IRoleRepository, RoleRepository>();
builder.Services.AddScoped<IRoleService, RoleService>();
// Permission Management
builder.Services.AddScoped<IPermissionRepository, PermissionRepository>();
builder.Services.AddScoped<IPermissionService, PermissionService>();
builder.Services.AddScoped<ILoginHistoryRepository, LoginHistoryRepository>();
builder.Services.AddScoped<ILoginHistoryService, LoginHistoryService>();
builder.Services.AddScoped<IAuditLogRepository, AuditLogRepository>();
builder.Services.AddScoped<IAuditLogService, AuditLogService>();
// Password Hashing
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
var app = builder.Build();


// DATABASE SEEDING
await using (var scope = app.Services.CreateAsyncScope())
{
    var dbContext = scope.ServiceProvider
        .GetRequiredService<LogisticsDbContext>();

    var passwordHasher = scope.ServiceProvider
    .GetRequiredService<IPasswordHasher<User>>();
    await DatabaseSeeder.SeedAsync(
   dbContext,
   passwordHasher,
   app.Configuration,
   app.Lifetime.ApplicationStopping
);
}


// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
