#!/bin/bash
sed -i '164d' server.ts
sed -i '164r temp_email_end.html' server.ts
