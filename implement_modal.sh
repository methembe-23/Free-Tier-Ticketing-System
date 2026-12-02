#!/bin/bash
# 1. Update the button to use state instead of the direct handler
sed -i 's/onClick={handleSendThankYouEmails}/onClick={() => setShowThankYouConfirm(true)}/g' src/App.tsx

# 2. Update the handler to remove window.confirm
sed -i '/if (!window.confirm("Are you sure you want to send Thank You emails/d' src/App.tsx

# 3. Add the modal code
cat << 'MODALEOF' > modal_code.ts
      <AnimatePresence>
        {showThankYouConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#110805] border border-emerald-500/30 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-serif text-emerald-500 mb-2">Confirm Sending</h3>
              <p className="text-sm text-stone-400 mb-6">
                You are about to send Thank You emails to ALL checked-in guests.
                The system will use the configured SMTP servers and process them in the background. Do you want to proceed?
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowThankYouConfirm(false)}
                  className="px-4 py-2 rounded-lg text-sm font-bold text-stone-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendThankYouEmails}
                  disabled={isSendingThankYouEmails}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                >
                  {isSendingThankYouEmails ? "Starting..." : "Yes, Send Emails"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
MODALEOF

# Find a good place to insert the modal. Right after the showClearConfirm modal is usually safe.
# Let's see if we can insert it before the last </div> in the file, or somewhere similar.
