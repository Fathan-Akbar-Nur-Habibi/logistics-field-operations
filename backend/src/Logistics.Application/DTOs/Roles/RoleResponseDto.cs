namespace Logistics.Application.DTOs.Roles;
public class RoleResponseDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public int UserCount { get; set; }
    public List<RolePermissionDto> Permissions { get; set; }= new();
}