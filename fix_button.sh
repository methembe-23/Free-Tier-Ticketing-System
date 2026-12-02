#!/bin/bash
sed -i 's/onClick={() => setShowThankYouConfirm(true)}/onClick={handleSendThankYouEmails}/g' src/App.tsx
