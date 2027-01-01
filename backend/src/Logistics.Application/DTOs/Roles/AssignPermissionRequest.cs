using System.ComponentModel.DataAnnotations;

namespace Logistics.Application.DTOs.Roles;
public class AssignPermissionRequest
{
    [Required]
    public Guid PermissionId { get; set; }
}