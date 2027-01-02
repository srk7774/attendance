
(()=>{
    const source = new URL(sourceUrl);
    const parts = source.pathname.split("/").filter(Boolean);

    const fetched = fetchedAt.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour12: true
    });

    const s = prompt(
        "Source: " + source.hostname + "\n" +
        "Repository: " + parts[0] + "/" + parts[1] + "\n" +
        "Fetched: " + fetched + " IST\n\n" +
        "Enter last THREE digits of PRESENT students' registration numbers:"
    );

    if (!s || !s.trim()) return;

    const a = s.trim().split(/[\s,;↵]+/);

    if (a.some(x => !/^\d{1,3}$/.test(x)))
        return alert("Invalid input. Enter only the last three digits.");

const present = Object.freeze(
    [...new Set(a.map(x => x.padStart(3, "0")))]
    .sort((a, b) => Number(a) - Number(b))
);

    // Verify processed input
    if (!confirm(
        "Registration numbers processed: " + present.size +
        "\n\n" + [...present].join(", ") +
        "\n\nAre these numbers correct?"
    )) return;

    const boxes = [...document.querySelectorAll(
        'input[type="checkbox"][name^="studentList["][name$=".checked"]'
    )];

    if (!boxes.length)
        return alert("Attendance list not found");

    // Extract registration number instead of serial number
    const rows = boxes.map(b => {
        const cell = b.closest("td");

        const reg = cell?.parentElement
            ?.cells[cell.cellIndex - 2]
            ?.textContent.trim() || "";

        return {
            b,
            reg,
            r: /^\d{3,}$/.test(reg) ? reg.slice(-3) : null
        };
    });

    if (rows.some(x => x.r === null || x.b.matches(":disabled")))
        return alert("Invalid or locked attendance list");

    // Prevent ambiguity if registration suffixes are duplicated
    const rolls = new Set(rows.map(x => x.r));

    if (rolls.size !== rows.length)
        return alert(
            "Duplicate registration number suffixes detected. " +
            "No attendance marked. Please verify manually."
        );

    if (rows.some(x => x.b.checked))
        return alert(
            "Existing attendance detected. " +
            "No changes made. Please correct manually."
        );

    const invalid = [...present].filter(r => !rolls.has(r));

    if (invalid.length)
        return alert(
            "Registration numbers not found: " + invalid.join(", ")
        );

    const absent = rows.filter(x => !present.has(x.r));

    if (!confirm(
        "Total students: " + rows.length +
        "\nPresent: " + present.size +
        "\nAbsent: " + absent.length +
        "\n\nPresent registration suffixes:\n" +
        ([...present].sort((a, b) => Number(a) - Number(b)).join(", ") || "None") +
        "\n\nAbsent registration suffixes:\n" +
        (absent.map(x => x.r).join(", ") || "None") +
        "\n\nConfirm the complete class is loaded. Proceed?"
    )) return;

    absent.forEach(({b}) => {
        if (!b.checked) b.click();
    });

    const errors = rows.filter(
        ({b,r}) => !b.isConnected || b.checked === present.has(r)
    );

    alert(errors.length
        ? "Verify registration numbers: " +
          errors.map(x => x.r).join(", ")
        : "Attendance marked successfully!\n\nPresent: " +
          present.size + "\nAbsent: " + absent.length +
          "\n\nVerify before submitting.");
})();
