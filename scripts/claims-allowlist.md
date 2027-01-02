# Sentences the claim guard should skip, with the reason they are allowed.
#
# Format:  <path prefix> :: <exact text that appears on that line> :: <why it is allowed>
# One line per sentence. Add to this file only after checking the sentence is a
# disclaimer, a quotation of a record, or a legal statement — never to silence a
# claim about what the Foundation has done.

# Disclaimers: the sentence says something is NOT guaranteed. That is the point.
src/pages/FundingPartnershipsPage.jsx :: no internet transmission or electronic storage system :: disclaimer
src/pages/FundingPartnershipsPage.jsx :: No investment, sales, profit, grant or employment outcome is guaranteed. :: disclaimer
src/pages/FundingPartnershipsPage.jsx :: A government scheme is not a guaranteed source of funds. :: disclaimer
src/pages/PrivacyPolicy.jsx :: no internet transmission or electronic storage system can be gua :: disclaimer (text truncated by line wrap)
src/pages/TermsAndConditions.jsx :: no internet-based system can be guaranteed to be completely secure :: disclaimer

# Certificate alt text: the certificate is issued TO a participant by the Foundation,
# not an award the Foundation received.
src/components/CertificateWall.jsx :: awarded to ${c.name} :: alt text of an issued certificate

# Course content: the sentence warns that the Foundation's orientation is NOT accredited training.
src/data/educationCoursesB.js :: not a substitute for accredited nursing training :: disclaimer
src/pages/FundingPartnershipsPage.jsx :: No guaranteed grant, tax deduction, job, return :: disclaimer
