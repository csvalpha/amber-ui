import Controller from '@ember/controller';
import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { compare } from 'amber-ui/utils/compare';

export default class DeclarationIndexController extends Controller {
  @service fetch;
  @service fileSaver;
  @service flashNotice;

  @tracked errorMessage = null;
  @tracked missingMandate = false;
  // What the treasurer typed, until then the stored booking number
  @tracked bookingNumberInput = null;

  get bookingNumberValue() {
    return this.bookingNumberInput ?? this.model.bookingNumber ?? '';
  }

  @action
  setBookingNumber(event) {
    this.bookingNumberInput = event.target.value;
  }

  // Booking is independent of the payment, it does not change the status
  @action
  async book() {
    const declaration = this.model;
    const isActive = () => this.model === declaration;
    const bookingNumber = this.bookingNumberValue;
    // eslint-disable-next-line camelcase -- API parameter name
    const body = { booking_number: bookingNumber };

    this.errorMessage = null;
    let response;
    try {
      response = await this.fetch.post(`/declarations/${declaration.id}/book`, {
        body,
      });
    } catch {
      if (isActive()) {
        this.errorMessage = 'Boeken mislukt, probeer het opnieuw.';
      }
      return;
    }

    if (response.ok) {
      this.flashNotice.sendSuccess('Declaratie geboekt!');
      const reloaded = await this.reloadAfterSuccess(declaration);
      // Until the reload shows the new number, and keep what was typed meanwhile or on another declaration
      if (reloaded && isActive() && this.bookingNumberValue === bookingNumber) {
        this.bookingNumberInput = null;
      }
      return;
    }

    const errors = await this.errorsFromResponse(response);
    if (isActive()) {
      this.errorMessage = `Boeken mislukt: ${
        errors.join(', ') || 'er ging iets mis.'
      }`;
    }
  }

  get sortedTransactions() {
    return (
      this.model.transactions.content?.toSorted((a, b) =>
        compare(a.createdAt, b.createdAt)
      ) ?? []
    );
  }

  @action
  async approve() {
    // The user can navigate to another declaration while the request is pending
    const declaration = this.model;
    const isActive = () => this.model === declaration;

    this.errorMessage = null;
    this.missingMandate = false;
    let response;
    try {
      response = await this.fetch.post(
        `/declarations/${declaration.id}/approve`
      );
    } catch {
      if (isActive()) {
        this.errorMessage = 'Goedkeuren mislukt, probeer het opnieuw.';
      }
      return;
    }

    if (response.ok) {
      this.flashNotice.sendSuccess('Declaratie goedgekeurd!');
      await this.reloadAfterSuccess(declaration);
      return;
    }

    const errors = await this.errorsFromResponse(response);
    if (!isActive()) {
      return;
    }
    // Approving requires an active direct debit mandate, see Declaration#approve! in amber-api
    this.missingMandate = errors.some((error) =>
      error.includes('incassomandaat')
    );
    const name = declaration.user.get('fullName');
    this.errorMessage = this.missingMandate
      ? `Goedkeuren kan niet: ${name} heeft geen actief incassomandaat. Voeg eerst een mandaat toe.`
      : `Goedkeuren mislukt: ${errors.join(', ') || 'er ging iets mis.'}`;
  }

  @action
  async markManuallyPaid() {
    const confirmed = window.confirm(
      'Weet je het zeker? Het openstaande bedrag wordt als handmatig uitbetaald gemarkeerd en niet meer met een incasso verrekend.'
    );
    if (!confirmed) {
      return;
    }

    const declaration = this.model;
    const isActive = () => this.model === declaration;

    this.errorMessage = null;
    let response;
    try {
      response = await this.fetch.post(
        `/declarations/${declaration.id}/mark_manually_paid`
      );
    } catch {
      // Don't retry automatically, the server may have recorded the payment
      if (isActive()) {
        this.errorMessage = 'Markeren mislukt, probeer het opnieuw.';
      }
      return;
    }

    if (response.ok) {
      this.flashNotice.sendSuccess(
        'Declaratie gemarkeerd als handmatig uitbetaald!'
      );
      await this.reloadAfterSuccess(declaration);
      return;
    }

    const errors = await this.errorsFromResponse(response);
    if (isActive()) {
      this.errorMessage = `Markeren mislukt: ${
        errors.join(', ') || 'er ging iets mis.'
      }`;
    }
  }

  // The action itself succeeded, so a failed refresh is not reported as a failed action
  async reloadAfterSuccess(declaration) {
    try {
      await declaration.reload();
      return true;
    } catch {
      this.flashNotice.sendWarning(
        'De declaratie kon niet ververst worden, herlaad de pagina.'
      );
      return false;
    }
  }

  @action
  async toggleIncludeInNextCollection(event) {
    const declaration = this.model;
    this.errorMessage = null;
    declaration.includeInNextCollection = event.target.checked;
    try {
      await declaration.save();
    } catch (error) {
      declaration.rollbackAttributes();
      this.errorMessage = `Opslaan mislukt: ${error}`;
    }
  }

  @action
  async downloadPdf() {
    // Capture before the download, the model can change while it is pending
    const { id, pdfFilename } = this.model;
    await this.download(
      `/declarations/${id}/pdf`,
      () => pdfFilename || `declaratie-${id}.pdf`
    );
  }

  // e.g. bon_2026-11-18_jan_de-vries_12_declaratie.jpg
  @action
  async downloadReceipt() {
    const { id, pdfFilename } = this.model;
    await this.download(`/declarations/${id}/receipt`, (blob) => {
      const extension = blob.type === 'application/pdf' ? 'pdf' : 'jpg';
      const base = pdfFilename?.replace(/\.pdf$/, '');
      return base
        ? `bon_${base}.${extension}`
        : `bon-declaratie-${id}.${extension}`;
    });
  }

  async download(url, filenameFor) {
    this.errorMessage = null;
    const response = await this.fetch.fetch(url);
    if (response.ok) {
      const blob = await response.blob();
      this.fileSaver.saveAs(blob, filenameFor(blob));
    } else {
      this.errorMessage = 'Downloaden mislukt.';
    }
  }

  async errorsFromResponse(response) {
    try {
      const json = await response.json();
      return (json.errors || [])
        .map((error) => error.detail || error.title)
        .filter(Boolean);
    } catch {
      return [];
    }
  }
}
