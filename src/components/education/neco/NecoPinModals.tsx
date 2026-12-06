import React from 'react';
import {
  SharedBuyNewPinModal,
  SharedCentreOwnerDashboardModal,
  SharedEnterPinModal,
} from '../SharedCbtPinModals';
import {
  getOrCreateNecoDeviceId,
  saveLocalNecoPinActivation,
  type LocalNecoPinActivation,
} from '../../../utils/necoPinActivation';

interface NecoEnterPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated: (activation: LocalNecoPinActivation) => void;
  onOpenBuyPin?: () => void;
  defaultName?: string;
  initialPin?: string;
  initialName?: string;
  initialPhone?: string;
}

export const NecoEnterPinModal: React.FC<NecoEnterPinModalProps> = (props) => (
  <SharedEnterPinModal
    {...props}
    sectorCode="NECO"
    getDeviceId={getOrCreateNecoDeviceId}
    saveLocalActivation={(activation) => saveLocalNecoPinActivation(activation)}
  />
);

interface NecoBuyNewPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
}

export const NecoBuyNewPinModal: React.FC<NecoBuyNewPinModalProps> = (props) => (
  <SharedBuyNewPinModal {...props} sectorCode="NECO" />
);

interface NecoCentreOwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NecoCentreOwnerDashboardModal: React.FC<NecoCentreOwnerDashboardModalProps> = (
  props
) => <SharedCentreOwnerDashboardModal {...props} sectorCode="NECO" />;
