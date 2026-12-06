import React from 'react';
import {
  SharedBuyNewPinModal,
  SharedCentreOwnerDashboardModal,
  SharedEnterPinModal,
} from './SharedCbtPinModals';
import {
  getOrCreateDeviceId,
  saveLocalPinActivation,
  type LocalPinActivation,
} from '../../utils/jambPinActivation';

interface EnterPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated: (activation: LocalPinActivation) => void;
  onOpenBuyPin?: () => void;
  defaultName?: string;
  initialPin?: string;
  initialName?: string;
  initialPhone?: string;
}

export const EnterPinModal: React.FC<EnterPinModalProps> = (props) => (
  <SharedEnterPinModal
    {...props}
    sectorCode="JAMB"
    getDeviceId={getOrCreateDeviceId}
    saveLocalActivation={(activation) => saveLocalPinActivation(activation)}
  />
);

interface BuyNewPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
}

export const BuyNewPinModal: React.FC<BuyNewPinModalProps> = (props) => (
  <SharedBuyNewPinModal {...props} sectorCode="JAMB" />
);

interface CentreOwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CentreOwnerDashboardModal: React.FC<CentreOwnerDashboardModalProps> = (props) => (
  <SharedCentreOwnerDashboardModal {...props} sectorCode="JAMB" />
);
