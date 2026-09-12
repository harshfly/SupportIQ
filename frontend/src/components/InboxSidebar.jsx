import React from 'react';
import {
  Inbox, CheckCircle2, Clock,
  ChevronRight, Sparkles, Plus,
} from 'lucide-react';

/**
 * 8 realistic support tickets for the demo inbox.
 */
export const INBOX_TICKETS = [
  {
    id: 'inb-1',
    sender: 'Rachel Kim',
    initials: 'RK',
    avatarColor: '#ff3b30',
    subject: 'Charged twice — need refund ASAP',
    preview: 'I was charged twice for my subscription this month and no one has responded...',
    body: 'I was charged twice for my subscription this month and no one has responded to my last 3 emails. This is unacceptable, I want a refund NOW. I can see both charges clearly on my bank statement — $29.99 on the 1st and another $29.99 on the 3rd. Please fix this immediately or I will be disputing through my bank.',
    time: '2m',
    priority: 'Urgent',
  },
  {
    id: 'inb-2',
    sender: 'Marcus Chen',
    initials: 'MC',
    avatarColor: '#ff9500',
    subject: 'Login attempts from unknown location',
    preview: 'URGENT: I think my account was hacked, there are login attempts from...',
    body: 'URGENT: I think my account was hacked. There are login attempts from a country I have never visited (IP logged from Romania) and my payment method was changed without my permission. I have not shared my credentials with anyone. Please lock my account immediately and investigate.',
    time: '8m',
    priority: 'Urgent',
  },
  {
    id: 'inb-3',
    sender: 'Priya Sharma',
    initials: 'PS',
    avatarColor: '#5e5ce6',
    subject: '504 errors on reporting dashboard',
    preview: 'Our entire ops team is blocked — reporting throws 504 on every query...',
    body: 'Our entire operations team is blocked. The reporting dashboard has been throwing HTTP 504 Gateway Timeout errors on every single query since this morning\'s v3.2.1 update. We have 12 analysts who cannot generate any reports. This is a production-critical issue affecting our daily operations. We need an urgent fix or rollback.',
    time: '18m',
    priority: 'High',
  },
  {
    id: 'inb-4',
    sender: 'James O\'Brien',
    initials: 'JO',
    avatarColor: '#30d158',
    subject: 'How to change my email address?',
    preview: 'Hi, I just need to update my account email. Couldn\'t find the option...',
    body: 'Hi there, I recently changed jobs and need to update the email address associated with my account from james@oldcompany.com to james.obrien@newplace.io. I looked through Settings and Account Preferences but couldn\'t find the option to change it. Could you help me with this? Thanks!',
    time: '34m',
    priority: 'Low',
  },
  {
    id: 'inb-5',
    sender: 'Sofia Martinez',
    initials: 'SM',
    avatarColor: '#bf5af2',
    subject: 'Feature request — dark mode for iOS',
    preview: 'Would love to see a dark mode option in the iOS app. Bright screens...',
    body: 'Hi team! I love your product and use it daily, but I would really love to see a dark mode option in the iOS app. The bright white screens are very hard on my eyes when I use the app in the evening. Several of my colleagues have mentioned the same thing. Is this on your roadmap? Thanks for considering!',
    time: '1h',
    priority: 'Low',
  },
  {
    id: 'inb-6',
    sender: 'David Park',
    initials: 'DP',
    avatarColor: '#ff9500',
    subject: 'API rate limit errors in production',
    preview: 'We\'re hitting 429 errors on your API since upgrading to Pro plan...',
    body: 'Since upgrading to the Pro plan yesterday, our backend integration is hitting 429 Too Many Requests errors on your REST API. According to our logs, we\'re making roughly 800 requests/minute which should be well within Pro limits (documented as 2000 req/min). Our customer-facing application depends on this integration and it is currently failing intermittently. Please investigate urgently.',
    time: '1h',
    priority: 'High',
  },
  {
    id: 'inb-7',
    sender: 'Emma Wilson',
    initials: 'EW',
    avatarColor: '#0071e3',
    subject: 'Invoice discrepancy for Q3',
    preview: 'The amount on invoice #INV-2024-0847 doesn\'t match our contract...',
    body: 'Hello, I\'m reaching out regarding invoice #INV-2024-0847 for Q3. The amount listed is $4,750 but our contract renewal agreement specifies $3,900/quarter with the 20% loyalty discount applied. Could you please review this and issue a corrected invoice? We need this resolved before our accounts payable deadline on the 15th. Thank you.',
    time: '2h',
    priority: 'Medium',
  },
  {
    id: 'inb-8',
    sender: 'Tyler Brooks',
    initials: 'TB',
    avatarColor: '#34c759',
    subject: 'Reset password not working',
    preview: 'Tried the password reset flow 3 times — never get the email...',
    body: 'Hi support, I\'ve been trying to reset my password for the past hour. I\'ve clicked "Forgot Password" and entered my email (tyler.brooks@gmail.com) three separate times, but I never receive the reset email. I\'ve checked my spam and junk folders thoroughly. My account is definitely registered under this email. Could you manually trigger a reset or help me regain access?',
    time: '3h',
    priority: 'Medium',
  },
  {
    id: 'inb-9',
    sender: 'Elena Rostova',
    initials: 'ER',
    avatarColor: '#ff2d55',
    subject: 'SAML SSO failure — Okta cert mismatch',
    preview: 'Our enterprise login is failing for all 350 employees after IdP cert update...',
    body: 'Our enterprise single sign-on (SSO) integration has broken after updating our Okta signing certificate this morning. All 350 of our active staff members are receiving "SAML assertion invalid: certificate fingerprint mismatch" and cannot access their workflows. We need urgent escalation to an identity / security engineer to update the IdP metadata on your end immediately.',
    time: '3h',
    priority: 'Urgent',
  },
  {
    id: 'inb-10',
    sender: 'Lucas Silva',
    initials: 'LS',
    avatarColor: '#00c7be',
    subject: 'GDPR Right to be Forgotten deletion request',
    preview: 'Pursuant to Article 17 of GDPR, I am formally requesting complete data erasure...',
    body: 'Hello Data Protection Officer, pursuant to Article 17 of the General Data Protection Regulation (GDPR), I hereby formally request the permanent erasure of all personal data, telemetry, and payment records associated with my email (lucas.silva@techcorp.de). Please provide written confirmation once the purge has been executed within the statutory 30-day window.',
    time: '4h',
    priority: 'Medium',
  },
  {
    id: 'inb-11',
    sender: 'Aisha Patel',
    initials: 'AP',
    avatarColor: '#af52de',
    subject: 'Shopify webhook orders dropping intermittently',
    preview: 'Our checkout webhook endpoint is dropping payload deliveries during peak sales...',
    body: 'Our e-commerce store is experiencing critical webhook failures. Roughly 25% of "order.created" webhooks from Shopify are returning 500 errors or timing out silently during peak flash sales. As a result, customers are being charged without their orders syncing into our fulfillment warehouse. We need logs checked on your webhook delivery queue.',
    time: '5h',
    priority: 'High',
  },
  {
    id: 'inb-12',
    sender: 'Jonathan Vance',
    initials: 'JV',
    avatarColor: '#ff9500',
    subject: 'Annual enterprise pricing for 85 team seats',
    preview: 'We are currently piloting SupportIQ and want to migrate our entire support org...',
    body: 'Hello Sales and Support, our organization is currently wrapping up a pilot of SupportIQ. We are preparing to expand from 5 trial seats to 85 full agent seats across our Tier 1 and Tier 2 desks. Could someone from your enterprise sales or account team reach out with annual tier pricing, SLA options, and dedicated account manager terms? Thank you.',
    time: '6h',
    priority: 'Medium',
  },
  {
    id: 'inb-13',
    sender: 'Chloe Bennett',
    initials: 'CB',
    avatarColor: '#32ade6',
    subject: 'App crashes immediately on Android 14',
    preview: 'Ever since updating to Android 14, the mobile app crashes whenever attaching photos...',
    body: 'Ever since updating my Samsung Galaxy S23 to Android 14, the mobile app crashes instantly whenever I tap to attach a screenshot to an open ticket. It seems related to the new granular photo permission prompt. I have reinstalled the app twice and cleared cache, but the crash persists. Sending logs from crash report #CR-99201.',
    time: '7h',
    priority: 'Medium',
  },
  {
    id: 'inb-14',
    sender: 'Devon Miller',
    initials: 'DM',
    avatarColor: '#ff3b30',
    subject: 'Cancel subscription due to recent price hike',
    preview: 'I want to cancel our Business subscription immediately. A 40% unannounced price increase...',
    body: 'I want to cancel our Business tier subscription immediately effective next billing cycle. The unannounced 40% price increase from $99/mo to $139/mo is completely unjustified for our small team. Unless there is a grandfathered rate or discount plan available, please cancel our subscription and do not renew our card.',
    time: '8h',
    priority: 'High',
  },
  {
    id: 'inb-15',
    sender: 'Hannah Schmidt',
    initials: 'HS',
    avatarColor: '#5856d6',
    subject: 'Locked out — lost Authenticator app / backup codes',
    preview: 'I lost my phone during travel and cannot complete 2FA login to admin account...',
    body: 'I lost my phone during travel over the weekend and do not have access to my Google Authenticator app. My backup codes were saved in a note on the same device. I am locked out of my administrator account and need identity verification to reset 2FA so I can manage our workspace. I can provide photo ID and recent billing invoice as proof of ownership.',
    time: '10h',
    priority: 'Urgent',
  },
];

const PRIORITY_DOT = {
  Urgent: '#ff3b30',
  High: '#ff9500',
  Medium: '#ffcc00',
  Low: '#30d158',
};

export default function InboxSidebar({
  tickets,
  selectedId,
  analyzedIds,
  onSelectTicket,
  loading,
  onOpenNewTicket,
}) {
  const pendingCount = tickets.filter((t) => !analyzedIds.has(t.id)).length;
  const progress = Math.round((analyzedIds.size / tickets.length) * 100);

  return (
    <div
      className="flex flex-col h-full"
      style={{
        background: 'var(--surface-primary)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
      }}
    >
      {/* ── Header ──────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-5 pt-4 pb-3"
        style={{ borderBottom: '1px solid var(--border-secondary)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span
              className="text-[15px] font-bold tracking-[-0.02em]"
              style={{ color: 'var(--text-primary)' }}
            >
              Inbox
            </span>
            {pendingCount > 0 && (
              <span
                className="text-[10px] font-bold min-w-[20px] h-[20px] flex items-center justify-center rounded-full"
                style={{ background: 'var(--accent)', color: '#fff' }}
              >
                {pendingCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenNewTicket}
              className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all active:scale-95"
              style={{
                background: 'var(--accent-ultra-light)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
              }}
              title="Create or test a custom ticket"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>

            <div
              className="hidden xs:flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-md"
              style={{
                background: 'var(--bg-secondary)',
                color: 'var(--text-quaternary)',
                border: '1px solid var(--border-secondary)',
              }}
            >
              <Clock className="w-2.5 h-2.5" />
              Newest first
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex-1 h-[4px] rounded-full overflow-hidden"
            style={{ background: 'var(--bg-tertiary)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${progress}%`,
                background: progress === 100
                  ? 'var(--low)'
                  : 'linear-gradient(90deg, var(--accent), #5e5ce6)',
              }}
            />
          </div>
          <span
            className="text-[10px] font-semibold tabular-nums"
            style={{ color: progress === 100 ? 'var(--low)' : 'var(--accent)', minWidth: '28px', textAlign: 'right' }}
          >
            {analyzedIds.size}/{tickets.length}
          </span>
        </div>
      </div>

      {/* ── Ticket List ─────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {tickets.map((ticket) => {
          const isSelected = ticket.id === selectedId;
          const isAnalyzed = analyzedIds.has(ticket.id);
          const dotColor = PRIORITY_DOT[ticket.priority];

          return (
            <button
              key={ticket.id}
              type="button"
              disabled={loading && !isSelected}
              onClick={() => onSelectTicket(ticket)}
              className="w-full text-left relative transition-all duration-150 group"
              style={{
                padding: '12px 16px 12px 20px',
                borderBottom: '1px solid var(--border-secondary)',
                background: isSelected ? 'var(--accent-ultra-light)' : 'transparent',
                borderLeft: isSelected ? '3px solid var(--accent)' : '3px solid transparent',
                opacity: isAnalyzed && !isSelected ? 0.50 : 1,
                cursor: loading && !isSelected ? 'wait' : 'pointer',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) e.currentTarget.style.background = 'var(--bg-secondary)';
              }}
              onMouseLeave={(e) => {
                if (!isSelected) e.currentTarget.style.background = 'transparent';
              }}
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-bold text-white"
                  style={{
                    background: isAnalyzed && !isSelected
                      ? 'var(--text-quaternary)'
                      : ticket.avatarColor,
                  }}
                >
                  {ticket.initials}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-[2px]">
                    <span
                      className="text-[12px] truncate"
                      style={{
                        color: 'var(--text-primary)',
                        fontWeight: isAnalyzed ? 500 : 700,
                      }}
                    >
                      {ticket.sender}
                    </span>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {isAnalyzed && (
                        <CheckCircle2 className="w-3 h-3" style={{ color: 'var(--low)' }} />
                      )}
                      <span className="text-[10px] font-medium" style={{ color: 'var(--text-quaternary)' }}>
                        {ticket.time}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mb-[2px]">
                    <span
                      className="w-[5px] h-[5px] rounded-full flex-shrink-0"
                      style={{ background: dotColor }}
                    />
                    <span
                      className="text-[11px] truncate leading-snug"
                      style={{
                        color: isAnalyzed ? 'var(--text-tertiary)' : 'var(--text-primary)',
                        fontWeight: isAnalyzed ? 400 : 600,
                      }}
                    >
                      {ticket.subject}
                    </span>
                  </div>

                  <p
                    className="text-[10px] truncate leading-snug"
                    style={{ color: 'var(--text-quaternary)' }}
                  >
                    {ticket.preview}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Footer ──────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-5 py-3 flex items-center justify-center gap-1.5"
        style={{
          borderTop: '1px solid var(--border-secondary)',
        }}
      >
        <Sparkles className="w-3 h-3" style={{ color: 'var(--accent)', opacity: 0.6 }} />
        <span className="text-[10px] font-medium" style={{ color: 'var(--text-quaternary)' }}>
          SupportIQ · AI Triage Engine
        </span>
      </div>
    </div>
  );
}
