// API pública da feature "assets": é o que outras features/telas podem importar.
export { default as AssetLogo } from './components/AssetLogo';
export { default as AssetSearch } from './components/AssetSearch';
export { default as TypeBadge } from './components/TypeBadge';
export { assetService } from './services/assetService';
export { ASSET_TYPES, assetTypeLabel, sectorLabel, subSectorLabel } from './utils/assets';
