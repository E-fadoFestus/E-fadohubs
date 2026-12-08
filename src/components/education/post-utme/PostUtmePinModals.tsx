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
  type PostUtmeSubSector,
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
  subSector?: PostUtmeSubSector;
}

export const PostUtmeEnterPinModal: React.FC<PostUtmeEnterPinModalProps> = ({
  subSector = 'POSTUTME_UNI',
  ...props
}) => (
  <SharedEnterPinModal
    {...props}
    sectorCode={subSector}
    getDeviceId={getOrCreatePostUtmeDeviceId}
    saveLocalActivation={(activation, scope) => {
      if (scope?.id) {
        saveSchoolPostUtmePinActivation(scope.id, { ...activation, subSector });
      } else {
        saveLocalPostUtmePinActivation(activation, subSector);
      }
    }}
  />
);

interface PostUtmeBuyNewPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
  subSector?: PostUtmeSubSector;
}

export const PostUtmeBuyNewPinModal: React.FC<PostUtmeBuyNewPinModalProps> = ({
  subSector = 'POSTUTME_UNI',
  ...props
}) => <SharedBuyNewPinModal {...props} sectorCode={subSector} />;

interface PostUtmeCentreOwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  subSector?: PostUtmeSubSector;
}

export const PostUtmeCentreOwnerDashboardModal: React.FC<PostUtmeCentreOwnerDashboardModalProps> = ({
  subSector = 'POSTUTME_UNI',
  ...props
}) => <SharedCentreOwnerDashboardModal {...props} sectorCode={subSector} />;

