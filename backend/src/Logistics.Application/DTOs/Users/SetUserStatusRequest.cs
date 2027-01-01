using System.ComponentModel.DataAnnotations;
namespace Logistics.Application.DTOs.Users;

public class SetUserStatusRequest
{
    public bool IsActive { get; set; }
}