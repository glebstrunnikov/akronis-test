# Estimation plan

| Task                                                 | Estimated Time | Confidence Level | Dependencies |
| ---------------------------------------------------- | -------------- | ---------------- | ------------ |
| Assess the requirements, write estimations           | 2h             | High             | None         |
| Boilerplate code, routes, basic components           | 2h             | High             | None         |
| Basic UI: layout, header, footer, cards, inputs etc  | 4h             | High             | Boilerplate  |
| API: mock setup, frontend part                       | 1h             | High             | UI           |
| Role-based access (fake)                             | 1h             | Medium           | API          |
| Startup state logic, store, basic display by request | 1h             | Medium           | API, Roles   |
| Polling, data deduplication, error handling          | 3h             | Medium           | State        |
| Pagination/scroll                                    | 1h             | High             | UI, State    |
| Search                                               | 3h             | Medium           | UI, State    |
| Filters                                              | 3h             | Medium           | UI, State    |
| Language detection and switcher, i18n texts          | 2h             | High             | UI, State    |
| Security audit                                       | 2h             | Low              | Everything   |
| AI Bonus                                             | ?              | Low              | ?            |
| Responsive design insurance                          | 2h             | Medium           | Everything   |
| Documentation                                        | 2h             | High             | Everything   |

(Nested dependencies not mentioned)

# Assumptions

- API contract is stable.
- No real authentication required — role-based access is simulated on the frontend only.
- Design flexibility allowed.
- Mock data is sufficient.
- The deals include only the properties specified in the requirements and can be assigned to only one partner.
- Modern browser support only — no need to support IE or very old browsers.
- No accessibility audit required.
- Deal data volume is moderate — the dataset is in the tens/hundreds/low thousands, not millions.
- Machine/AI translation is acceptable for non-English languages.

# Risks

- Filter + search + pagination interaction is more complex than estimated. / Prototype the combined behavior early; simplify pagination to basic if needed.
- Some CSS edge cases are surprisingly time-consuming to fix. / Keep designs simple and functional; avoid complex layouts, prefer flexbox/grid patterns that are well-understood.
- Security audit reveals unexpected vulnerabilities. / Keep in mind the OWASP Top 10 checklist proactively during development, not just at the end.
- Mock API doesn't simulate edge cases well (timeouts, duplicates). / Build deliberate failure modes into the mock from the start.
- Security documentation takes longer than expected. / Draft it alongside implementation; don't leave it all to the end.

# Estimation method

The estimations have been made based on analysing the docs, tasks and the ways of fulfilling them using my professional experience as a frontend develoer.
