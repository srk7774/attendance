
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
        "Enter PRESENT roll numbers separated by commas or spaces:"
    );

    if (!s || !s.trim()) return;

    const a = s.trim().split(/[\s,;↵]+/);

    if (a.some(x => !/^\d+$/.test(x) || Number(x) < 1))
        return alert("Invalid roll numbers");

    const present = new Set(a.map(Number));
    if (!confirm(
    "Roll numbers processed: " + present.size +
    "\n\n" + [...present].join(", ") +
    "\n\nAre these roll numbers correct?"
)) return;

    const boxes = [...document.querySelectorAll(
        'input[type="checkbox"][name^="studentList["][name$=".checked"]'
    )];

    if (!boxes.length)
        return alert("Attendance list not found");

    const rows = boxes.map(b => ({
        b,
        r: Number(b.closest("tr")?.cells[0]?.textContent.trim())
    }));

    const rolls = new Set(rows.map(x => x.r));

    if (rows.some(x => !Number.isInteger(x.r) ||
        x.r < 1 || x.b.matches(":disabled")) ||
        rolls.size !== rows.length)
        return alert("Invalid or locked attendance list");

    if (rows.some(x => x.b.checked))
        return alert("Existing attendance detected. No changes made. Please correct manually.");

    const invalid = [...present].filter(r => !rolls.has(r));

    if (invalid.length)
        return alert("Roll numbers not found: " + invalid.join(", "));

    const absent = rows.filter(x => !present.has(x.r));


if (!confirm(
    "Total students: " + rows.length +
    "\nPresent: " + present.size +
    "\nAbsent: " + absent.length +
    "\n\nPresent roll numbers:\n" +
    ([...present].join(", ") || "None") +
    "\n\nAbsent roll numbers:\n" +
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
        ? "Verify roll numbers: " + errors.map(x => x.r).join(", ")
        : "Attendance marked successfully!\n\nPresent: " +
          present.size + "\nAbsent: " + absent.length +
          "\n\nVerify before submitting.");
})();
