import { getBuilding } from '@/lib/building';
import { PhotoManager } from '../../../phong/[id]/anh/manager';
import { prepareBuildingUploads, registerBuildingPhotos, removeBuildingPhoto, renameBuildingPhoto, reorderBuildingPhotos } from '../../../actions';

export const metadata = { title: 'Ảnh tòa nhà' };
export const dynamic = 'force-dynamic';

export default async function BuildingPhotos() {
  const { building, photos } = await getBuilding();
  return (
    <PhotoManager ownerId="building" subtitle={building.name} backHref="/quan-ly/quan-tri/toa-nha"
      hint="Ảnh đầu tiên là ảnh bìa trang chủ (nên chọn ảnh mặt tiền, chụp dọc). Nhấn giữ hoặc chuột phải → Đặt tên ảnh (Sân thượng, Quầy cafe…)."
      initial={photos.map((p) => ({ id: p.id, url: p.url, label: p.label }))}
      actions={{ prepare: prepareBuildingUploads, register: registerBuildingPhotos, reorder: reorderBuildingPhotos, remove: removeBuildingPhoto, rename: renameBuildingPhoto }} />
  );
}
