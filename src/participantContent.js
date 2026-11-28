export const participantReference = {
  "home": {
    "label": "Global Creators Summit · Inaugural Edition 2027",
    "title": "History has only one first edition. Be part of it.",
    "accent": "Be part of it.",
    "lead": "Become a Founding Participant. Make your name part of the Global Creators Summit journey.",
    "body": [],
    "items": [],
    "note": "",
    "fee": "ZERO PREREGISTRATION FEE",
    "micro": "Selection is subject to profile verification and Selection Committee approval. Recognition requires confirmed participation in the inaugural edition.",
    "links": [
      "Start your application →",
      "Explore your recognition"
    ]
  },
  "benefits": {
    "label": "The founding generation",
    "title": "Recognition that belongs to the first edition.",
    "accent": "the first edition.",
    "lead": "Founding Participant is an exclusive recognition for eligible creators who participate in the inaugural summit. It acknowledges their place in the first chapter of GCS.",
    "body": [],
    "items": [
      [
        "Official Founding Participants Registry",
        "Your name included in the official record of eligible inaugural participants."
      ],
      [
        "Your dedicated profile",
        "A verified public creator profile you manage with its own URL and QR code, subject to GCS approval."
      ],
      [
        "Exclusive commemorative memento",
        "A physical token of recognition for eligible Founding Participants."
      ]
    ],
    "note": "Early access to official updates and selected opportunities is also planned. The memento shown is a concept; final production details will be confirmed."
  },
  "eligibility": {
    "label": "Who can apply?",
    "title": "Your work. Your identity.",
    "accent": "Your identity.",
    "lead": "Creators from different countries, languages and creative disciplines are invited to express their interest.",
    "body": [
      "Follower count alone does not determine selection. Applications are assessed through digital assessment, profile verification and Selection Committee review."
    ],
    "items": [],
    "note": "",
    "disciplines": [
      "Video & Film · Art & Design",
      "Music & Sound · Writing & Podcasts",
      "Social & Short Video · AI & New Tech",
      "Business of Creating · Gaming & Interactive Media"
    ]
  },
  "selection": {
    "label": "Selection & verification",
    "title": "Six steps to recognition.",
    "accent": "recognition.",
    "lead": "",
    "body": [],
    "items": [
      [
        "Submit your application",
        "Complete the free preregistration form with accurate personal, educational, professional and creator details, including relevant digital platform links."
      ],
      [
        "Open Source Digital Assessment",
        "Review of publicly available digital presence, published content, authenticity, credibility and responsible online conduct."
      ],
      [
        "Profile verification",
        "Your identity, professional background, creator credentials and submitted profile information are reviewed for accuracy and consistency."
      ],
      [
        "Selection Committee review",
        "Applications are evaluated under internal selection criteria, taking into account the digital assessment and profile verification."
      ],
      [
        "Official notification",
        "Selected applicants receive official communication regarding their selection, participation requirements and next steps."
      ],
      [
        "Founding Participant recognition",
        "Eligible selected creators who confirm participation and attend the inaugural edition receive official Founding Participant recognition."
      ]
    ],
    "note": "Preregistration does not guarantee selection or admission. Final participation fees, eligibility rules and terms will be announced separately."
  },
  "apply": {
    "label": "Preregistration",
    "title": "Start your application.",
    "accent": "application.",
    "lead": "No preregistration fee. Complete your creator profile for consideration when applications open.",
    "body": [
      "Tell us who you are. Birthday greetings are optional.",
      "Describe your creative approach, background and public work.",
      "Tell us why you wish to join the founding generation."
    ],
    "items": [],
    "note": "JavaScript is disabled. All sections are visible for review. No data can be submitted.",
    "banner": "Review version only: This form is a preview. It does not transmit, submit or store personal information. Please use sample details for testing."
  },
  "questions": {
    "label": "Frequently asked questions",
    "title": "Know before you apply.",
    "accent": "you apply.",
    "lead": "",
    "body": [],
    "items": [],
    "note": "Prelaunch policy preview: the selection, profile publication, login and QR code systems described above are planned features. Final eligibility, terms and privacy requirements must be approved before applications open."
  }
}

export const applicationSteps = [
  {
    "title": "Personal profile",
    "lead": "Tell us who you are. Birthday greetings are optional.",
    "groups": [
      {
        "label": "Full name *",
        "help": "",
        "controls": [
          {
            "id": "fullname",
            "type": "text",
            "required": true,
            "placeholder": "Your full name",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Country of residence *",
        "help": "",
        "controls": [
          {
            "id": "country",
            "type": "text",
            "required": true,
            "placeholder": "Country",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "City *",
        "help": "",
        "controls": [
          {
            "id": "city",
            "type": "text",
            "required": true,
            "placeholder": "City",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Email address *",
        "help": "",
        "controls": [
          {
            "id": "email",
            "type": "email",
            "required": true,
            "placeholder": "name@example.com",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "WhatsApp number (optional)",
        "help": "",
        "controls": [
          {
            "id": "whatsapp",
            "type": "tel",
            "required": false,
            "placeholder": "Including country code",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Birthday (optional)",
        "help": "Day and month only, for optional birthday greetings. No birth year required.",
        "controls": [
          {
            "id": "birthDay",
            "type": "select",
            "required": false,
            "placeholder": "",
            "options": [
              "Day",
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              "10",
              "11",
              "12",
              "13",
              "14",
              "15",
              "16",
              "17",
              "18",
              "19",
              "20",
              "21",
              "22",
              "23",
              "24",
              "25",
              "26",
              "27",
              "28",
              "29",
              "30",
              "31"
            ],
            "maxLength": null
          },
          {
            "id": "birthMonth",
            "type": "select",
            "required": false,
            "placeholder": "",
            "options": [
              "Month",
              "January",
              "February",
              "March",
              "April",
              "May",
              "June",
              "July",
              "August",
              "September",
              "October",
              "November",
              "December"
            ],
            "maxLength": null
          }
        ]
      },
      {
        "label": "I would like to receive personalised birthday and special occasion greetings from GCS (optional).",
        "help": "",
        "controls": [
          {
            "id": "greetings",
            "type": "checkbox",
            "required": false,
            "placeholder": "",
            "options": [],
            "maxLength": null
          }
        ]
      }
    ]
  },
  {
    "title": "Creator & professional profile",
    "lead": "Describe your creative approach, background and public work.",
    "groups": [
      {
        "label": "Highest educational qualification *",
        "help": "",
        "controls": [
          {
            "id": "education",
            "type": "select",
            "required": true,
            "placeholder": "",
            "options": [
              "Select an option",
              "No formal qualification",
              "School education",
              "Higher secondary education",
              "Diploma / Vocational education",
              "Bachelor’s degree",
              "Master’s degree",
              "Earned doctorate (PhD or equivalent recognised degree)",
              "Other qualification",
              "Prefer not to disclose"
            ],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Field of study / specialisation (optional)",
        "help": "",
        "controls": [
          {
            "id": "study",
            "type": "text",
            "required": false,
            "placeholder": "e.g. Journalism, Engineering, Fine Arts",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Awarding institution (optional)",
        "help": "Provide only authentic, accurately represented qualifications.",
        "controls": [
          {
            "id": "institution",
            "type": "text",
            "required": false,
            "placeholder": "Official institution name",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Current profession / occupation *",
        "help": "",
        "controls": [
          {
            "id": "occupation",
            "type": "text",
            "required": true,
            "placeholder": "e.g. Creator, Educator, Entrepreneur",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Years in content creation *",
        "help": "",
        "controls": [
          {
            "id": "experience",
            "type": "select",
            "required": true,
            "placeholder": "",
            "options": [
              "Select an option",
              "Less than 1 year",
              "1 - 3 years",
              "3 - 5 years",
              "5 - 10 years",
              "More than 10 years"
            ],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Creator identity / approach *",
        "help": "Choose the approach that best describes your work. This is how you describe your own work. It does not confer verified GCS status.",
        "controls": [
          {
            "id": "creatorIdentity",
            "type": "select",
            "required": true,
            "placeholder": "",
            "options": [
              "Select an option",
              "Attention Creator",
              "Authority Creator",
              "Responsible Creator",
              "General Creator",
              "Hybrid Creator",
              "Not Specifically Categorised"
            ],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Primary creative discipline *",
        "help": "",
        "controls": [
          {
            "id": "category",
            "type": "select",
            "required": true,
            "placeholder": "",
            "options": [
              "Select an option",
              "Video & Film",
              "Art & Design",
              "Music & Sound",
              "Writing & Podcasts",
              "Social & Short Video",
              "AI & New Tech",
              "Business of Creating",
              "Gaming & Interactive Media",
              "Other"
            ],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Content language(s) *",
        "help": "",
        "controls": [
          {
            "id": "language",
            "type": "text",
            "required": true,
            "placeholder": "Your primary content language",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Primary digital platform *",
        "help": "",
        "controls": [
          {
            "id": "platform",
            "type": "select",
            "required": true,
            "placeholder": "",
            "options": [
              "Select an option",
              "YouTube",
              "Instagram",
              "Facebook",
              "X",
              "LinkedIn",
              "TikTok",
              "Spotify",
              "Twitch",
              "Website / Blog",
              "Other"
            ],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Primary public profile or portfolio URL *",
        "help": "",
        "controls": [
          {
            "id": "profile",
            "type": "url",
            "required": true,
            "placeholder": "https://...",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "Additional public profile URL (optional)",
        "help": "",
        "controls": [
          {
            "id": "additional",
            "type": "url",
            "required": false,
            "placeholder": "https://...",
            "options": [],
            "maxLength": null
          }
        ]
      }
    ]
  },
  {
    "title": "Final application",
    "lead": "Tell us why you wish to join the founding generation.",
    "groups": [
      {
        "label": "Brief introduction *",
        "help": "",
        "controls": [
          {
            "id": "intro",
            "type": "textarea",
            "required": true,
            "placeholder": "Tell us about your work",
            "options": [],
            "maxLength": 1000
          }
        ]
      },
      {
        "label": "Why would you like to become a Founding Participant? *",
        "help": "",
        "controls": [
          {
            "id": "motivation",
            "type": "textarea",
            "required": true,
            "placeholder": "Share your motivation",
            "options": [],
            "maxLength": 1000
          }
        ]
      },
      {
        "label": "I confirm that the information entered is accurate and that public profile information may be reviewed for assessment and verification.",
        "help": "",
        "controls": [
          {
            "id": "accuracy",
            "type": "checkbox",
            "required": true,
            "placeholder": "",
            "options": [],
            "maxLength": null
          }
        ]
      },
      {
        "label": "I understand that selection through this application and subsequent participation will be subject to the final official Terms and Conditions and Privacy Notice of Global Creators Summit (GCS).",
        "help": "",
        "controls": [
          {
            "id": "ack",
            "type": "checkbox",
            "required": true,
            "placeholder": "",
            "options": [],
            "maxLength": null
          }
        ]
      }
    ]
  }
]
