export type TermsBlock = { type: 'p'; text: string } | { type: 'list'; items: string[] }

export interface TermsSection {
  heading: string
  blocks: TermsBlock[]
}

export const TERMS_EFFECTIVE_DATE = '[Insert Date]'

export const TERMS_INTRO =
  'Welcome to WingXLink. By creating an account or using our platform, you agree to comply with these Terms & Conditions. If you do not agree, you must not use the platform.'

export const TERMS_SECTIONS: TermsSection[] = [
  {
    heading: '1. Purpose of WingXLink',
    blocks: [
      {
        type: 'p',
        text: 'WingXLink is a networking and recruitment platform that connects creative professionals, hiring managers, production teams, agents, and organisations within the creative industry. Users may showcase portfolios, upload projects, apply for opportunities, collaborate, and communicate through the platform.',
      },
    ],
  },
  {
    heading: '2. User Accounts',
    blocks: [
      {
        type: 'list',
        items: [
          'You must provide accurate, complete, and up-to-date information when creating an account.',
          'You are responsible for maintaining the confidentiality of your login credentials.',
          'You are responsible for all activity carried out under your account.',
          'You must be at least 18 years old, or have permission from a parent or legal guardian where permitted by applicable law.',
        ],
      },
    ],
  },
  {
    heading: '3. Personal Information',
    blocks: [
      { type: 'p', text: 'By using WingXLink, you consent to providing personal information necessary for operating your account, including but not limited to:' },
      { type: 'list', items: ['Name', 'Email address', 'Phone number (optional)', 'Professional information', 'Portfolio materials', 'Profile photographs', 'Employment or educational history'] },
      {
        type: 'p',
        text: 'You should only upload information that you are comfortable sharing with potential employers, collaborators, or other users. Your personal information will be handled in accordance with our Privacy Policy.',
      },
    ],
  },
  {
    heading: '4. Ownership of Content',
    blocks: [
      { type: 'p', text: 'You retain ownership of all original content that you upload to WingXLink, including:' },
      { type: 'list', items: ['Portfolios', 'Artwork', 'Scripts', 'Videos', 'Photography', 'Music', 'Designs', 'Written work', 'Other creative materials'] },
      {
        type: 'p',
        text: 'By uploading content, you grant WingXLink a non-exclusive licence to display, host, and distribute that content solely for the purpose of operating the platform.',
      },
    ],
  },
  {
    heading: '5. Uploading Projects and Creative Work',
    blocks: [
      { type: 'p', text: 'Users are responsible for ensuring they have the legal right to upload any material shared on WingXLink.' },
      { type: 'p', text: 'You must not upload:' },
      {
        type: 'list',
        items: [
          'Copyrighted material that you do not own or have permission to use.',
          'Confidential or proprietary information without authorisation.',
          'Offensive, discriminatory, defamatory, or illegal content.',
          'Malware or malicious software.',
        ],
      },
      { type: 'p', text: 'WingXLink reserves the right to remove any content that violates these Terms.' },
    ],
  },
  {
    heading: '6. Scripts and Screenplays',
    blocks: [
      { type: 'p', text: 'To help protect intellectual property and encourage collaboration:' },
      {
        type: 'list',
        items: [
          'Users are encouraged to upload only short excerpts or sample pages of scripts rather than complete screenplays.',
          'As a guideline, uploaded script samples should generally be limited to 2–5 pages.',
          'Full scripts should only be shared privately with trusted collaborators or after appropriate agreements have been made.',
        ],
      },
      { type: 'p', text: 'WingXLink cannot guarantee the protection of unpublished ideas shared publicly.' },
    ],
  },
  {
    heading: '7. Intellectual Property and Plagiarism',
    blocks: [
      { type: 'p', text: 'Users must only upload work that they created or have permission to use.' },
      { type: 'p', text: 'The following are strictly prohibited:' },
      {
        type: 'list',
        items: [
          'Claiming ownership of another person’s work.',
          'Uploading stolen or copied creative material.',
          'Misrepresenting authorship or credits.',
          'Using AI-generated or third-party work while falsely claiming it as entirely original.',
        ],
      },
      {
        type: 'p',
        text: 'If WingXLink reasonably determines that a user has intentionally taken credit for another person’s work or repeatedly infringed intellectual property rights, the account may be:',
      },
      { type: 'list', items: ['Suspended;', 'Permanently removed from the platform; and', 'Reported to the appropriate rights holder where necessary.'] },
    ],
  },
  {
    heading: '8. Recruitment and Applications',
    blocks: [
      { type: 'p', text: 'Hiring managers are responsible for ensuring that:' },
      { type: 'list', items: ['Job postings are genuine.', 'Opportunity descriptions are accurate.', 'Recruitment decisions comply with applicable employment and anti-discrimination laws.'] },
      { type: 'p', text: 'WingXLink is not responsible for employment decisions made by users.' },
    ],
  },
  {
    heading: '9. User Conduct',
    blocks: [
      { type: 'p', text: 'Users agree to treat others respectfully and must not:' },
      {
        type: 'list',
        items: [
          'Harass or threaten other users.',
          'Engage in hate speech or discriminatory behaviour.',
          'Impersonate another individual or organisation.',
          'Spam or send unsolicited commercial messages.',
          'Attempt to gain unauthorised access to the platform or other users’ accounts.',
        ],
      },
      { type: 'p', text: 'Violation of these rules may result in account suspension or permanent removal.' },
    ],
  },
  {
    heading: '10. Reporting Misconduct',
    blocks: [
      { type: 'p', text: 'Users are encouraged to report:' },
      { type: 'list', items: ['Copyright infringement.', 'Fake profiles.', 'Fraudulent job postings.', 'Harassment.', 'Inappropriate content.', 'Identity theft.'] },
      { type: 'p', text: 'WingXLink reserves the right to investigate reports and take appropriate action.' },
    ],
  },
  {
    heading: '11. Limitation of Liability',
    blocks: [
      { type: 'p', text: 'WingXLink provides a platform for networking and recruitment but does not guarantee:' },
      { type: 'list', items: ['Employment opportunities.', 'Auditions.', 'Collaborations.', 'Business partnerships.', 'The accuracy of information posted by users.'] },
      { type: 'p', text: 'Users engage with one another at their own risk.' },
    ],
  },
  {
    heading: '12. Account Suspension or Termination',
    blocks: [
      { type: 'p', text: 'WingXLink may suspend or permanently terminate accounts that:' },
      {
        type: 'list',
        items: [
          'Breach these Terms & Conditions.',
          'Upload illegal or infringing material.',
          'Commit plagiarism or intellectual property theft.',
          'Engage in fraudulent activity.',
          'Harass or abuse other users.',
          'Attempt to compromise the security of the platform.',
        ],
      },
    ],
  },
  {
    heading: '13. Changes to These Terms',
    blocks: [
      {
        type: 'p',
        text: 'WingXLink may update these Terms & Conditions from time to time. Continued use of the platform after changes are published constitutes acceptance of the updated Terms.',
      },
    ],
  },
  {
    heading: '14. Contact',
    blocks: [{ type: 'p', text: 'If you have any questions regarding these Terms & Conditions, please contact WingXLink through the support page or designated contact email.' }],
  },
]
