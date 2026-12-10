export function getTheFirstLetterOfTheOrganizersName(organizerName: string): string[] {
    const trimmed = organizerName.trim();
    if (!trimmed) return [];
    return trimmed
        .split(/\s+/)
        .map(word => word.charAt(0));
}
