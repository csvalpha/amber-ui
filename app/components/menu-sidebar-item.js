import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';

export default class MenuSidebarItemComponent extends Component {
  @service layoutManager;

  popup = null;

  @action
  closeAfterNavigation() {
    if (this.args.minor) {
      this.layoutManager.closeProfileMenu();
    }

    this.layoutManager.closeLeftSidebarIfOnMobile();
  }

  @action
  showPopup(event) {
    if (!this.popup) {
      this.popup = document.createElement('div');
      this.popup.appendChild(document.createTextNode(this.args.title));
      this.popup.className = 'menu-sidebar-item-popup';
    }

    if (!this.layoutManager.leftSideBarExpanded) {
      document.body.appendChild(this.popup);
      this.popup.style.top = `${
        event.currentTarget.getBoundingClientRect().top
      }px`;
    }
  }

  @action
  hidePopup() {
    if (this.popup?.parentNode) {
      document.body.removeChild(this.popup);
    }
  }

  willDestroy() {
    super.willDestroy(...arguments);
    this.hidePopup();
  }
}
