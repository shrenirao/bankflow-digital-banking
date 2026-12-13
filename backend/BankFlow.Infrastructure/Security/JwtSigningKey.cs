namespace BankFlow.Infrastructure.Security;

public static class JwtSigningKey
{
    private const int MinimumKeyLengthBytes = 32;

    public static byte[] GetKeyBytes(string? configuredKey)
    {
        if (string.IsNullOrWhiteSpace(configuredKey))
        {
            throw new InvalidOperationException(
                "Configuration error: Jwt:Key is required. Supply a Base64-encoded key through User Secrets or Jwt__Key.");
        }

        byte[] keyBytes;

        try
        {
            keyBytes = Convert.FromBase64String(configuredKey);
        }
        catch (FormatException)
        {
            throw new InvalidOperationException(
                "Configuration error: Jwt:Key must be Base64-encoded key material.");
        }

        if (keyBytes.Length < MinimumKeyLengthBytes)
        {
            throw new InvalidOperationException(
                "Configuration error: Jwt:Key must decode to at least 32 bytes. Generate it with a cryptographically secure random number generator.");
        }

        return keyBytes;
    }
}
