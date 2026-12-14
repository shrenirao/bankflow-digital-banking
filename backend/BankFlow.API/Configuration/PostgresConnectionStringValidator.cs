using Npgsql;

namespace BankFlow.API.Configuration;

internal static class PostgresConnectionStringValidator
{
    private const string InvalidConnectionStringMessage =
        "Configuration error: ConnectionStrings:DefaultConnection must be a valid PostgreSQL connection string with Host, Database, and Username. Configure it using User Secrets or ConnectionStrings__DefaultConnection.";

    public static string Validate(string? connectionString)
    {
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "Configuration error: ConnectionStrings:DefaultConnection is required. Configure it using User Secrets or ConnectionStrings__DefaultConnection.");
        }

        NpgsqlConnectionStringBuilder parsedConnectionString;

        try
        {
            parsedConnectionString =
                new NpgsqlConnectionStringBuilder(connectionString);
        }
        catch (Exception exception) when (
            exception is ArgumentException or FormatException)
        {
            throw new InvalidOperationException(
                InvalidConnectionStringMessage);
        }

        if (string.IsNullOrWhiteSpace(parsedConnectionString.Host) ||
            string.IsNullOrWhiteSpace(parsedConnectionString.Database) ||
            string.IsNullOrWhiteSpace(parsedConnectionString.Username))
        {
            throw new InvalidOperationException(
                InvalidConnectionStringMessage);
        }

        return connectionString;
    }
}
