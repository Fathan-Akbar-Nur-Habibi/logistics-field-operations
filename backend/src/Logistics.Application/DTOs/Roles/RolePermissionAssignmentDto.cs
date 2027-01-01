namespace Logistics.Application.DTOs.Roles;

public class RolePermissionAssignmentDto
{
    public Guid RoleId { get; set; }
    public string RoleCode { get; set; } = string.Empty;
    public string RoleName { get; set; } = string.Empty;
    public List<RolePermissionDto> Permissions { get; set; } = new();
}