import React from 'react';
import {
  SharedBuyNewPinModal,
  SharedCentreOwnerDashboardModal,
  SharedEnterPinModal,
} from '../SharedCbtPinModals';
import {
  getOrCreateWaecDeviceId,
  saveLocalWaecPinActivation,
  type LocalWaecPinActivation,
} from '../../../utils/waecPinActivation';

interface WaecEnterPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated: (activation: LocalWaecPinActivation) => void;
  onOpenBuyPin?: () => void;
  defaultName?: string;
  initialPin?: string;
  initialName?: string;
  initialPhone?: string;
}

export const WaecEnterPinModal: React.FC<WaecEnterPinModalProps> = (props) => (
  <SharedEnterPinModal
    {...props}
    sectorCode="WAEC"
    getDeviceId={getOrCreateWaecDeviceId}
    saveLocalActivation={(activation) => saveLocalWaecPinActivation(activation)}
  />
);

interface WaecBuyNewPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
}

export const WaecBuyNewPinModal: React.FC<WaecBuyNewPinModalProps> = (props) => (
  <SharedBuyNewPinModal {...props} sectorCode="WAEC" />
);

interface WaecCentreOwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WaecCentreOwnerDashboardModal: React.FC<WaecCentreOwnerDashboardModalProps> = (
  props
) => <SharedCentreOwnerDashboardModal {...props} sectorCode="WAEC" />;
