import LegalPage from "@/components/LegalPage";

const supportEmail = "openmarket323@gmail.com";

export default function ContactPage() {
  return (
    <LegalPage title="Contact and privacy requests">
      <p>
        For OPENMARKET customer support, supplier enquiries, business proposals and general
        marketplace questions, email our official business inbox:
      </p>
      <p className="mt-3">
        <a className="font-bold underline" href={`mailto:${supportEmail}`}>
          {supportEmail}
        </a>
      </p>
      <p>
        Please include your order number or supplier business name where relevant. Do not email
        passwords, full payment-card details or unnecessary identity documents.
      </p>
      <h2>Privacy requests</h2>
      <p>
        You may use the same address to request access to, correction of or deletion of personal
        information where permitted by law. We may verify your identity proportionately before
        disclosing or changing personal information.
      </p>
      <p>
        OPENMARKET's registered operating-entity name, physical/postal address and confirmed
        Information Officer details still need to be added to the final legal notices before
        launch. This contact email does not replace those legal disclosures.
      </p>
      <h2>Regulator</h2>
      <p>
        For independent POPIA information, visit{" "}
        <a href="https://inforegulator.org.za/popia/" target="_blank" rel="noreferrer">
          the Information Regulator
        </a>.
      </p>
    </LegalPage>
  );
}
