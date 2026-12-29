import { Boxes, ReceiptText, Siren } from 'lucide-react'
import { SAMPLE_REQUIREMENTS } from './sample.js'

// Fictional requirements. They describe no real client or project.
export const EXAMPLES = [
  { name: 'Incident management', icon: Siren, text: SAMPLE_REQUIREMENTS },
  {
    name: 'Supplier invoice approval',
    icon: ReceiptText,
    text: `The finance team receives supplier invoices by email as PDF files and types the data into the accounting system by hand.

We want invoices to be registered automatically and sent to the right manager for approval depending on the amount and the cost centre.

Managers should be able to approve or reject from their phone. Finance needs to see which invoices are blocked and why, and the auditors must be able to check who approved each one.`,
  },
  {
    name: 'Stock transfers between stores',
    icon: Boxes,
    text: `Our stores often run out of products that other stores still have in stock. Today the staff call each other to find them.

Store employees should be able to search for a product, see which nearby stores have it and request a transfer. The other store must confirm it before the product is sent.

The regional managers want a weekly summary of transfers. It has to work with our current point-of-sale system.`,
  },
]
