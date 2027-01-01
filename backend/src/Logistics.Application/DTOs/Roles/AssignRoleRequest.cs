using System.ComponentModel.DataAnnotations;
namespace Logistics.Application.DTOs.Roles;
public class AssignRoleRequest
{
    [Required]
    public Guid RoleId { get; set; }
}
