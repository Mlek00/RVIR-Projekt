import { router, useLocalSearchParams } from "expo-router";
import { Timestamp } from "@react-native-firebase/firestore";
import OutingForm from "@/components/outings/OutingForm";
import { createOuting } from "@/services/outings";
import { addPhotoToRecord } from "@/services/storage";

export default function NewOuting() {
  const { spotId } = useLocalSearchParams<{ spotId?: string }>();

  return (
    <OutingForm
      initial={{ spotId }}
      onSubmit={async (values, photos) => {
        const id = await createOuting({ ...values, dateTime: Timestamp.fromDate(values.dateTime) });
        for (const photo of photos) await addPhotoToRecord("outings", id, photo).catch(console.error);
        router.back();
      }}
    />
  );
}
