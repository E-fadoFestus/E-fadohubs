import React from 'react';
import {
  SharedBuyNewPinModal,
  SharedCentreOwnerDashboardModal,
  SharedEnterPinModal,
  type SectorSchoolScope,
} from '../SharedCbtPinModals';
import {
  getOrCreatePostUtmeDeviceId,
  saveLocalPostUtmePinActivation,
  saveSchoolPostUtmePinActivation,
  type LocalPostUtmePinActivation,
} from '../../../utils/postUtmePinActivation';

export type PostUtmeSchoolScope = SectorSchoolScope;

interface PostUtmeEnterPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated: (activation: LocalPostUtmePinActivation) => void;
  onOpenBuyPin?: () => void;
  defaultName?: string;
  initialPin?: string;
  initialName?: string;
  initialPhone?: string;
  schoolScope?: PostUtmeSchoolScope | null;
}

export const PostUtmeEnterPinModal: React.FC<PostUtmeEnterPinModalProps> = (props) => (
  <SharedEnterPinModal
    {...props}
    sectorCode="POSTUTME"
    getDeviceId={getOrCreatePostUtmeDeviceId}
    saveLocalActivation={(activation, scope) => {
      if (scope?.id) {
        saveSchoolPostUtmePinActivation(scope.id, activation);
      } else {
        saveLocalPostUtmePinActivation(activation);
      }
    }}
  />
);

interface PostUtmeBuyNewPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
}

export const PostUtmeBuyNewPinModal: React.FC<PostUtmeBuyNewPinModalProps> = (props) => (
  <SharedBuyNewPinModal {...props} sectorCode="POSTUTME" />
);

interface PostUtmeCentreOwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PostUtmeCentreOwnerDashboardModal: React.FC<PostUtmeCentreOwnerDashboardModalProps> = (
  props
) => <SharedCentreOwnerDashboardModal {...props} sectorCode="POSTUTME" />;
