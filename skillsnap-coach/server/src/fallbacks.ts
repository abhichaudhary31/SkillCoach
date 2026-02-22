import type { SkillCard } from './schemas.js';

export const FALLBACK_SKILLCARDS: Record<string, SkillCard> = {
  LADDER_001: {
    title: 'Ladder Setup Quick Safety Check',
    timeSeconds: 60,
    steps: [
      {
        say: 'Check the ground where the ladder will sit.',
        do: 'Ensure the surface is level, firm, and dry. Clear any debris or tripping hazards.',
        why: 'A stable base prevents the ladder from shifting or sinking, which can cause falls.',
      },
      {
        say: 'Set up the ladder at the correct angle.',
        do: 'Use the 4-to-1 rule: For every 4 feet of height, the base should be 1 foot away from the wall.',
        why: 'The right angle balances stability and reach, preventing the ladder from tipping backward or sliding out.',
      },
      {
        say: 'Secure the top and bottom.',
        do: 'Ensure the top of the ladder extends at least 3 feet above the landing. Use a stabilizer or tie-off if available.',
        why: 'A secure ladder won\'t shift when you climb on or off, reducing fall risk.',
      },
      {
        say: 'Do a final visual check.',
        do: 'Look for any damage to the ladder (cracks, bent rungs). Check that all locks are engaged.',
        why: 'A damaged ladder can fail under your weight. Locked joints prevent collapse.',
      },
    ],
    watchOutFor: [
      {
        issue: 'Wet, slippery, or uneven ground.',
        why: 'The ladder can slide or tip, causing a fall.',
        fix: 'Move to a dry, level spot or use stabilizing pads.',
      },
      {
        issue: 'Overhead power lines or obstructions.',
        why: 'Contact with power lines can be fatal. Obstructions can knock you off balance.',
        fix: 'Keep at least 10 feet away from power lines. Clear the path overhead.',
      },
      {
        issue: 'Missing or damaged PPE (hard hat, harness).',
        why: 'PPE protects you from head injuries and falls.',
        fix: 'Get proper PPE before climbing. Report damaged equipment.',
      },
    ],
    teachBack: {
      questions: [
        {
          question: 'What is the 4-to-1 rule for ladder setup?',
          options: [
            'For every 4 feet of height, the base should be 1 foot away from the wall',
            'The ladder should be 4 feet tall for every 1 foot of reach',
            'Use 4 people to hold 1 ladder',
            'Check the ladder 4 times before using it once'
          ],
          correctAnswer: 0
        },
        {
          question: 'How far should the top of the ladder extend above the landing?',
          options: [
            '1 foot',
            '2 feet',
            '3 feet',
            '4 feet'
          ],
          correctAnswer: 2
        },
        {
          question: 'What should you do if you find a cracked rung on the ladder?',
          options: [
            'Use the ladder but avoid that rung',
            'Report it and do not use the ladder',
            'Tape it up and continue',
            'Only use it for short climbs'
          ],
          correctAnswer: 1
        },
        {
          question: 'What is the minimum safe distance from overhead power lines?',
          options: [
            '5 feet',
            '10 feet',
            '15 feet',
            '20 feet'
          ],
          correctAnswer: 1
        },
        {
          question: 'What type of ground surface is best for ladder setup?',
          options: [
            'Soft and grassy',
            'Sloped and convenient',
            'Level, firm, and dry',
            'Any available surface'
          ],
          correctAnswer: 2
        }
      ]
    },
    whenToEscalate: [
      'Ladder is damaged or missing parts.',
      'Ground is too unstable to set up safely.',
      'Overhead hazards (power lines, structures) cannot be avoided.',
      'You\'re unsure about the task or feel unsafe.',
    ],
    disclaimer: 'Training aid only. Follow site SOPs. Escalate to supervisor when unsure.',
  },
  PPE_001: {
    title: 'PPE Check Reminder',
    timeSeconds: 45,
    steps: [
      {
        say: 'Check your hard hat.',
        do: 'Inspect for cracks, dents, or worn suspension. Ensure it fits snugly.',
        why: 'A damaged hard hat won\'t protect your head from falling objects.',
      },
      {
        say: 'Verify safety glasses or face shield.',
        do: 'Clean lenses. Check for scratches or cracks. Ensure they fit properly.',
        why: 'Clear, intact eye protection prevents debris or chemical splashes from causing injury.',
      },
      {
        say: 'Inspect gloves and harness (if required).',
        do: 'Look for tears, worn spots, or missing buckles. Test all connections.',
        why: 'Damaged PPE can fail when you need it most.',
      },
    ],
    watchOutFor: [
      {
        issue: 'PPE is expired or damaged.',
        why: 'It won\'t provide adequate protection.',
        fix: 'Replace immediately. Do not work without proper PPE.',
      },
      {
        issue: 'PPE doesn\'t fit correctly.',
        why: 'Loose or tight PPE can be ineffective or uncomfortable, leading to removal.',
        fix: 'Adjust straps or request a different size.',
      },
    ],
    teachBack: {
      questions: [
        {
          question: 'What should you do if your hard hat has a crack?',
          options: [
            'Replace it immediately and do not use it',
            'Use it if the crack is small',
            'Tape it up and continue working',
            'Report it at the end of the shift'
          ],
          correctAnswer: 0
        },
        {
          question: 'What is the primary purpose of safety glasses?',
          options: [
            'To look professional',
            'To protect eyes from debris and particles',
            'To shield from sunlight',
            'To improve vision'
          ],
          correctAnswer: 1
        },
        {
          question: 'When should you wear your PPE?',
          options: [
            'Only when the supervisor is watching',
            'At all times in designated areas',
            'Only during dangerous tasks',
            'When you feel like it'
          ],
          correctAnswer: 1
        },
        {
          question: 'What should you do if PPE doesn\'t fit properly?',
          options: [
            'Wear it anyway',
            'Go without it',
            'Adjust it or request proper fitting equipment',
            'Share with a coworker'
          ],
          correctAnswer: 2
        }
      ]
    },
    whenToEscalate: [
      'PPE is damaged and no replacement is available.',
      'You\'re unsure which PPE is required for the task.',
      'PPE doesn\'t fit and adjustments don\'t help.',
    ],
    disclaimer: 'Training aid only. Follow site SOPs. Escalate to supervisor when unsure.',
  },
  SHELF_FIFO_001: {
    title: 'Restock with FIFO Rotation',
    timeSeconds: 75,
    steps: [
      {
        say: 'Check expiration dates on new stock.',
        do: 'Sort new items by date, oldest first.',
        why: 'This ensures you rotate stock correctly and don\'t place expired items on the shelf.',
      },
      {
        say: 'Move older stock to the front.',
        do: 'Pull forward items already on the shelf. Place new stock behind them.',
        why: 'First In, First Out (FIFO) prevents waste by selling older items before they expire.',
      },
      {
        say: 'Inspect for damaged or expired items.',
        do: 'Remove any items past their date or with damaged packaging.',
        why: 'Selling expired or damaged goods risks customer safety and brand reputation.',
      },
      {
        say: 'Face and tidy the shelf.',
        do: 'Align labels forward, straighten rows, and fill empty spots.',
        why: 'A neat shelf improves customer experience and makes it easier to spot issues.',
      },
    ],
    watchOutFor: [
      {
        issue: 'Overstock that doesn\'t fit on the shelf.',
        why: 'Excess stock can block aisles or get damaged.',
        fix: 'Store extra in the back room following FIFO. Update inventory.',
      },
      {
        issue: 'Products with torn or missing labels.',
        why: 'Customers can\'t identify the product or price.',
        fix: 'Relabel or remove from the floor. Report to manager.',
      },
    ],
    teachBack: {
      questions: [
        {
          question: 'What does FIFO stand for?',
          options: [
            'First In, First Out',
            'Fast In, Fast Out',
            'Find It, Fix Organize',
            'First Item, Final Order'
          ],
          correctAnswer: 0
        },
        {
          question: 'Why is FIFO important?',
          options: [
            'It looks better on shelves',
            'It ensures older stock is sold first to prevent expiration',
            'It makes stocking faster',
            'It reduces the need for labeling'
          ],
          correctAnswer: 1
        },
        {
          question: 'What should you check on products during rotation?',
          options: [
            'The price only',
            'The brand name',
            'The expiration date',
            'The barcode'
          ],
          correctAnswer: 2
        },
        {
          question: 'Where should newer products be placed?',
          options: [
            'At the front of the shelf',
            'Behind older stock',
            'On a different shelf',
            'In the back room'
          ],
          correctAnswer: 1
        }
      ]
    },
    whenToEscalate: [
      'Large quantity of expired stock found.',
      'Damaged items need to be logged as shrink.',
      'Unclear about product handling or storage requirements.',
    ],
    disclaimer: 'Training aid only. Follow store SOPs. Escalate to supervisor when unsure.',
  },
  SHELF_FACE_001: {
    title: 'Front-Facing and Tidy Shelf',
    timeSeconds: 50,
    steps: [
      {
        say: 'Pull products to the front edge of the shelf.',
        do: 'Align each item so the label faces forward and is visible to customers.',
        why: 'Front-facing products look organized and help customers find what they need quickly.',
      },
      {
        say: 'Straighten rows and remove empty packaging.',
        do: 'Clear any trash, cardboard, or damaged items from the shelf.',
        why: 'A clean shelf improves appearance and reduces safety hazards.',
      },
      {
        say: 'Check for price tag accuracy.',
        do: 'Ensure each product has a correct, visible price label.',
        why: 'Accurate pricing builds customer trust and avoids checkout issues.',
      },
    ],
    watchOutFor: [
      {
        issue: 'Messy or disorganized shelves.',
        why: 'Customers may not find items, leading to lost sales.',
        fix: 'Tidy the area immediately. Make it part of your routine.',
      },
      {
        issue: 'Empty spaces on high-traffic shelves.',
        why: 'Out-of-stock items frustrate customers and hurt sales.',
        fix: 'Restock promptly or add a "coming soon" sign if inventory is delayed.',
      },
    ],
    teachBack: {
      questions: [
        {
          question: 'Why is front-facing important?',
          options: [
            'It makes the shelf look organized and helps customers find items easily',
            'It uses less shelf space',
            'It prevents theft',
            'It makes restocking faster'
          ],
          correctAnswer: 0
        },
        {
          question: 'What should you do with misplaced products?',
          options: [
            'Leave them for someone else',
            'Return them to their correct location',
            'Put them anywhere',
            'Hide them'
          ],
          correctAnswer: 1
        },
        {
          question: 'When should you face products?',
          options: [
            'Only at closing',
            'Once a week',
            'Throughout your shift',
            'Only when a manager asks'
          ],
          correctAnswer: 2
        },
        {
          question: 'How should price tags be positioned?',
          options: [
            'Facing down',
            'Clearly visible to customers',
            'Hidden',
            'Sideways'
          ],
          correctAnswer: 1
        }
      ]
    },
    whenToEscalate: [
      'Persistent stock shortages that need manager attention.',
      'Pricing errors or missing labels.',
      'Shelf damage or safety hazards.',
    ],
    disclaimer: 'Training aid only. Follow store SOPs. Escalate to supervisor when unsure.',
  },
  HAND_HYGIENE_001: {
    title: 'Hand Hygiene Reminder',
    timeSeconds: 40,
    steps: [
      {
        say: 'Locate hand sanitizer or sink.',
        do: 'Use alcohol-based hand sanitizer (60%+ alcohol) or wash with soap and water for 20 seconds.',
        why: 'Proper hand hygiene reduces the spread of infections.',
      },
      {
        say: 'Clean all surfaces of your hands.',
        do: 'Rub palms, backs of hands, between fingers, under nails, and wrists.',
        why: 'Germs hide in these areas and can transfer to patients or surfaces.',
      },
      {
        say: 'Dry hands completely.',
        do: 'Use a clean paper towel or air dryer. Avoid touching faucet or door handle with bare hands.',
        why: 'Wet hands spread germs more easily than dry hands.',
      },
    ],
    watchOutFor: [
      {
        issue: 'Empty or malfunctioning sanitizer dispensers.',
        why: 'You can\'t perform hand hygiene, increasing infection risk.',
        fix: 'Report immediately and use an alternate station.',
      },
      {
        issue: 'Gloves worn when hand hygiene is required.',
        why: 'Gloves don\'t replace hand hygiene and can harbor germs if not changed properly.',
        fix: 'Remove gloves, perform hand hygiene, then put on new gloves if needed.',
      },
    ],
    teachBack: {
      questions: [
        {
          question: 'How long should you wash your hands with soap and water?',
          options: [
            '5 seconds',
            '10 seconds',
            'At least 20 seconds',
            '1 minute'
          ],
          correctAnswer: 2
        },
        {
          question: 'Which areas are often missed when washing hands?',
          options: [
            'Palms',
            'Between fingers, under nails, and thumbs',
            'Wrists',
            'Fingertips'
          ],
          correctAnswer: 1
        },
        {
          question: 'When must you wash your hands in healthcare?',
          options: [
            'Only at the start of shift',
            'Before and after patient contact',
            'Only when visibly dirty',
            'Once per hour'
          ],
          correctAnswer: 1
        },
        {
          question: 'What should you use to dry your hands?',
          options: [
            'Your clothing',
            'Air dry only',
            'Clean paper towel or air dryer',
            'A shared towel'
          ],
          correctAnswer: 2
        },
        {
          question: 'Why is proper handwashing important?',
          options: [
            'To smell good',
            'To prevent spreading germs and infections',
            'To follow rules',
            'To look clean'
          ],
          correctAnswer: 1
        }
      ]
    },
    whenToEscalate: [
      'Hand hygiene supplies are unavailable or malfunctioning.',
      'Skin irritation or allergic reaction to sanitizer.',
      'Unsure when hand hygiene is required for a specific task.',
    ],
    disclaimer: 'Training aid only. Follow facility SOPs. Escalate to supervisor when unsure.',
  },
  PPE_DONDOFF_001: {
    title: 'PPE Don/Doff Reminder',
    timeSeconds: 70,
    steps: [
      {
        say: 'Perform hand hygiene before donning PPE.',
        do: 'Use hand sanitizer or wash hands for 20 seconds.',
        why: 'Clean hands prevent contamination of PPE.',
      },
      {
        say: 'Put on PPE in the correct order: gown, mask, goggles/face shield, gloves.',
        do: 'Ensure gown covers torso, mask fits snugly, and gloves cover gown cuffs.',
        why: 'Proper donning protects you and prevents gaps in coverage.',
      },
      {
        say: 'Remove PPE in the correct order: gloves, goggles, gown, mask.',
        do: 'Avoid touching the outside of PPE. Discard in designated bins.',
        why: 'Incorrect doffing can contaminate your hands or clothes.',
      },
      {
        say: 'Perform hand hygiene after doffing PPE.',
        do: 'Use hand sanitizer or wash hands immediately.',
        why: 'Final hand hygiene removes any germs that may have transferred during removal.',
      },
    ],
    watchOutFor: [
      {
        issue: 'PPE doesn\'t fit properly.',
        why: 'Gaps or loose areas reduce protection.',
        fix: 'Adjust or request a different size before entering the patient area.',
      },
      {
        issue: 'Touching the outside of gloves or mask during removal.',
        why: 'This can transfer germs to your hands or face.',
        fix: 'Follow the doffing sequence carefully. Re-do hand hygiene if you touch contaminated areas.',
      },
    ],
    teachBack: {
      questions: [
        {
          question: 'What is the correct order for putting on PPE?',
          options: [
            'Gloves, gown, mask, eye protection',
            'Gown, mask, goggles or face shield, gloves',
            'Mask, gloves, gown, eye protection',
            'Eye protection, gown, mask, gloves'
          ],
          correctAnswer: 1
        },
        {
          question: 'What should you do before putting on PPE?',
          options: [
            'Eat a snack',
            'Perform hand hygiene',
            'Check your phone',
            'Tie your shoes'
          ],
          correctAnswer: 1
        },
        {
          question: 'How should the gown be fastened?',
          options: [
            'Leave it open',
            'Tie at neck and waist to fully cover',
            'Just tie at the neck',
            'Use tape'
          ],
          correctAnswer: 1
        },
        {
          question: 'What should gloves cover?',
          options: [
            'Just the hands',
            'Hands, leaving wrists exposed',
            'Extend over gown cuffs',
            'Only fingertips'
          ],
          correctAnswer: 2
        },
        {
          question: 'What if PPE tears during use?',
          options: [
            'Continue using it',
            'Remove and replace it safely',
            'Tape it',
            'Ignore it'
          ],
          correctAnswer: 1
        }
      ]
    },
    whenToEscalate: [
      'PPE is unavailable or damaged.',
      'Unsure which PPE is required for a specific patient or task.',
      'Contamination occurs during donning or doffing.',
    ],
    disclaimer: 'Training aid only. Follow facility SOPs. Escalate to supervisor when unsure.',
  },
};
