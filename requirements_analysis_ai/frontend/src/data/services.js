import jira from '../assets/brands/jira.svg'
import servicenow from '../assets/brands/servicenow.svg'

/**
 * Sample records for the simulated integration. They are fictional and belong to
 * no company. Two are not in English, to show that the analysis translates them.
 */
export const SERVICES = {
  servicenow: {
    name: 'ServiceNow',
    icon: servicenow,
    recordName: 'change request',
    addressLabel: 'Instance address',
    address: 'your-company.service-now.com',
    userLabel: 'User name',
    user: 'name.surname',
    needs: 'its ServiceNow instance, its user accounts and an administrator who authorizes this app',
    records: [
      {
        id: 'CHG0041873',
        title: 'Self-service password reset for store staff',
        kind: 'Normal change',
        state: 'Assess',
        language: 'English',
        text: `Store employees call the help desk every time they forget their password, and they cannot open the till until somebody answers.

They should be able to reset it themselves from any store computer or from their phone, after proving who they are. Store managers must be able to unlock the account of someone in their team.

The security team needs a record of every reset and an alert when the same account is reset several times in one day.`,
      },
      {
        id: 'CHG0042016',
        title: 'Alerts when a cold room leaves its temperature range',
        kind: 'Normal change',
        state: 'New',
        language: 'English',
        text: `The warehouse checks the temperature of its cold rooms by hand twice a day. Last quarter we lost stock because a door stayed open during the night.

We want the sensors to send their readings to a central application. The person on duty must get an alert on their phone when a room is out of range, and confirm that they are taking care of it.

The quality team needs a monthly report by room to show to the inspectors.`,
      },
      {
        id: 'CHG0042154',
        title: 'Firma digital de los partes de mantenimiento',
        kind: 'Normal change',
        state: 'New',
        language: 'Spanish',
        text: `Los técnicos rellenan los partes de mantenimiento en papel y los entregan a final de semana. Muchos llegan incompletos o se pierden.

Queremos que el técnico rellene el parte en una tableta, adjunte fotos y recoja la firma del cliente. Debe funcionar también sin conexión.

El responsable de zona tiene que revisar los partes del día y facturación los necesita en el programa de contabilidad.`,
      },
    ],
  },
  jira: {
    name: 'Jira',
    icon: jira,
    recordName: 'issue',
    addressLabel: 'Site address',
    address: 'your-company.atlassian.net',
    userLabel: 'Work email',
    user: 'name@your-company.com',
    needs: 'its Jira site, its user accounts and an administrator who authorizes this app',
    records: [
      {
        id: 'SHOP-218',
        title: 'Let customers change their delivery date online',
        kind: 'Story',
        state: 'To do',
        language: 'English',
        text: `Customers phone us to change the delivery date of an order. It is the first reason for calls to customer service.

They should be able to pick another date and time slot from their account until the evening before the delivery. The transport company must receive the change, and the customer a confirmation by email.

Customer service needs to see the history of changes of each order.`,
      },
      {
        id: 'FIN-94',
        title: 'Expense claims with a photo of the receipt',
        kind: 'Epic',
        state: 'In refinement',
        language: 'English',
        text: `Employees fill in a spreadsheet with their expenses and staple the receipts to a printed copy.

We want them to take a photo of the receipt with their phone, check the amount that the application reads and send the claim to their manager. Claims over a certain amount also need the approval of the finance director.

Finance must be able to export the approved claims to pay them with the salaries.`,
      },
      {
        id: 'FAC-57',
        title: 'Buchung von Besprechungsräumen',
        kind: 'Story',
        state: 'To do',
        language: 'German',
        text: `Die Mitarbeiter finden oft keinen freien Besprechungsraum, obwohl viele reservierte Räume leer bleiben.

Sie sollen freie Räume nach Größe und Ausstattung suchen und direkt buchen können. Wenn sich nach fünfzehn Minuten niemand anmeldet, soll der Raum automatisch wieder frei werden.

Das Facility Management braucht eine Auswertung der Nutzung pro Etage.`,
      },
    ],
  },
}

export const toRequirements = ({ title, text }) => `${title}\n\n${text}`
