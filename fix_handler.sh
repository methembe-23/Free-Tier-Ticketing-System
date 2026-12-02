#!/bin/bash
awk '
  /const handleSendThankYouEmails = async \(\) => \{/ {
    print $0
    print "    if (!window.confirm(\"Are you sure you want to send Thank You emails to ALL checked-in guests? The system will use the configured SMTP servers and process them in the background.\")) return;"
    next
  }
  { print $0 }
' src/App.tsx > src/App.tmp.tsx
mv src/App.tmp.tsx src/App.tsx
