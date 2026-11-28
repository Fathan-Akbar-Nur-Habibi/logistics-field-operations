using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Logistics.Application.DTOs.Auth;
using Logistics.Application.Interfaces.Auth;
using Logistics.Domain.Entities;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Logistics.API.Authentication;

public class JwtTokenService : IJwtTokenService
{
    private readonly JwtOptions _jwtOptions;

    public JwtTokenService(IOptions<JwtOptions> jwtOptions)
    {
        _jwtOptions = jwtOptions.Value;
    }

    public LoginResponse GenerateToken(User user,IReadOnlyCollection<string> roles,IReadOnlyCollection<string> permissions)
    {
        var now = DateTimeOffset.UtcNow;
        var expiresAt = now.AddMinutes(_jwtOptions.AccessTokenExpirationMinutes);
        var key = new SymmetricSecurityKey(Convert.FromBase64String(_jwtOptions.Secret));

        var credentials = new SigningCredentials(key,SecurityAlgorithms.HmacSha256);

        // JWT Claims
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(JwtRegisteredClaimNames.Iat,now.ToUnixTimeSeconds().ToString(),ClaimValueTypes.Integer64),
            new("username", user.Username),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new("name", user.FullName)
        };
        // Role Claims
        foreach (var role in roles.Distinct())
        {
            claims.Add(new Claim("role", role));
        }
        // Permission Claims
        foreach (var permission in permissions.Distinct())
        {
            claims.Add(new Claim("permission", permission));
        }

        var token = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            notBefore: now.UtcDateTime,
            expires: expiresAt.UtcDateTime,
            signingCredentials: credentials
        );
        var accessToken = new JwtSecurityTokenHandler().WriteToken(token);
        return new LoginResponse
        {
            AccessToken = accessToken,
            TokenType = "Bearer",
            ExpiresAt = expiresAt,
            User = new UserLoginResponse
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                FullName = user.FullName,
                Roles = roles.Distinct().ToList(),
                Permissions = permissions.Distinct().ToList()
            }
        };
    }
}
