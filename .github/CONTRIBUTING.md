# Contributing

First off, thanks for your interest in contributing to MailtoUI! 🙌 🎉

If you'd like to contribute to this project, please first discuss with me the change you wish to make via [an issue](https://github.com/mariordev/mailtoui/issues) (recommended) or [Twitter](https://twitter.com/mariordev) **before working on it**.

Please note there's a code of conduct, please follow it in all your interactions with this project.

## Pull Requests

Ask first before working on any feature. It's never fun for either party to decline a pull request after you've invested time and effort working on it. I ask contributors that you first [submit your proposed change as an issue](https://github.com/mariordev/mailtoui/issues) to discuss what you have in mind.

If you work on any part of the project, please ensure there are no dependencies injected into the library. One of the goals of MailtoUI is to be lean and have no dependencies to worry about.

Please do not use CSS nesting. While it does make code more compact, or even look "more advanced", it also makes code a bit harder to read, in my opinion. Call me old school, but I prefer the more verbose traditional syntax which makes code more readable and easier to follow.

## Coding Standards

MailtoUI coding standards are defined in [eslint.config.js](https://github.com/mariordev/mailtoui/blob/master/eslint.config.js) and [.prettierrc.json](https://github.com/mariordev/mailtoui/blob/master/.prettierrc.json).

To check your code against these standards:

```
npm run lint
```

To automatically fix any violations to these standards in your code:

```
npm run lint -- --fix
npm run format
```

To work on MailtoUI in the site's Playground page, and to run the tests:

```
npm run dev
npm test
```

The docs live in `docs/`, one folder per major version (`docs/v2/README.md`), and the website is built from them. To work on the docs with the site running:

```
npm run docs:dev
```

## Code of Conduct

### Pledge

In the interest of fostering an open and welcoming environment, we as
contributors and maintainers pledge to making participation in this project and
its community a harassment-free experience for everyone, regardless of age, body
size, disability, ethnicity, gender identity and expression, level of experience,
nationality, personal appearance, race, religion, or sexual identity and
orientation.

### Standards

Examples of behavior that contributes to creating a positive environment
include:

- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the end-users of this project
- Showing empathy towards other developers and/or community members

Examples of unacceptable behavior by participants include:

- The use of sexualized language or imagery and unwelcome sexual attention or
  advances
- Trolling, insulting/derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information, such as a physical or electronic
  address, without explicit permission
- Other conduct which could reasonably be considered inappropriate in a
  professional setting

### Responsibilities

Project maintainers are responsible for clarifying the standards of acceptable
behavior and are expected to take appropriate and fair corrective action in
response to any instances of unacceptable behavior.

Project maintainers have the right and responsibility to remove, edit, or
reject comments, commits, code, wiki edits, issues, and other contributions
that are not aligned to this Code of Conduct, or to ban temporarily or
permanently any contributor for other behaviors that they deem inappropriate,
threatening, offensive, or harmful.

### Scope

This Code of Conduct applies both within project spaces and in public spaces
when an individual is representing the project or its community. Examples of
representing a project or community include using an official project e-mail
address, posting via an official social media account, or acting as an appointed
representative at an online or offline event. Representation of a project may be
further defined and clarified by project maintainers.

### Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be
reported by contacting the project owner privately via [Twitter DM](https://twitter.com/mariordev). All
complaints will be reviewed and investigated and will result in a response that
is deemed necessary and appropriate to the circumstances.

### Attribution

This Code of Conduct is adapted from the [Contributor Covenant][homepage], version 1.4,
available at [http://contributor-covenant.org/version/1/4][version]

[homepage]: http://contributor-covenant.org
[version]: http://contributor-covenant.org/version/1/4/
