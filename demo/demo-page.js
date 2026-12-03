// The demo page's own controls: the theme switch and a button that adds a mailto link
// after MailtoUI has run.
const darkThemeStylesheet = document.getElementById('dark-theme');
const themeSwitch = document.getElementById('theme-switch');
const addLinkButton = document.getElementById('add-link');

themeSwitch.addEventListener('change', () => {
    darkThemeStylesheet.disabled = !themeSwitch.checked;
});

let addedLinkCount = 0;

addLinkButton.addEventListener('click', () => {
    addedLinkCount += 1;

    const paragraph = document.createElement('p');
    const link = document.createElement('a');
    link.className = 'mailtoui';
    link.href = `mailto:added${addedLinkCount}@example.com?subject=Added link ${addedLinkCount}`;
    link.textContent = `Added mailto link ${addedLinkCount}`;
    paragraph.appendChild(link);

    document.getElementById('links').appendChild(paragraph);
});
