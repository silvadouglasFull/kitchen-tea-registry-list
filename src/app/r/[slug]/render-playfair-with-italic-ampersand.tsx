export function renderPlayfairWithItalicAmpersand(text: string) {
    if (!text.includes("&")) {
        return <span className="not-italic">{text}</span>;
    }
    const parts = text.split("&");
    return parts.map((part, idx) => (
        <span key={idx}>
            <span className="not-italic">{part}</span>
            {idx < parts.length - 1 && (
                <span className="mx-0.5 italic text-[#f4b8c1]">&amp;</span>
            )}
        </span>
    ));
}