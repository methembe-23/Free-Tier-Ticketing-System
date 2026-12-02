#!/bin/bash
awk '
  BEGIN { skip = 0 }
  /\{showThankYouConfirm && \(/ { skip = 1 }
  skip && /                  \{isSendingThankYouEmails \? "Starting\.\.\." : "Yes, Send Emails"\}/ { skip_until_end = 1 }
  skip && skip_until_end && /        \)\}/ { skip = 0; skip_until_end = 0; next }
  !skip { print $0 }
' src/App.tsx > src/App.tmp.tsx
mv src/App.tmp.tsx src/App.tsx
