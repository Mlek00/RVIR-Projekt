import { router, useLocalSearchParams } from "expo-router";
import { Timestamp } from "@react-native-firebase/firestore";
import OutingForm from "@/components/outings/OutingForm";
import { createOuting } from "@/services/outings";
import { addPhotoToRecord } from "@/services/storage";


export default function NewOuting() {
  const { spotId } = useLocalSearchParams<{ spotId: string }>();

  return (
    <OutingForm
      onSubmit={async ({ newPhoto, ...values }) => {
        const id = await createOuting({ ...values, spotId, dateTime: Timestamp.fromDate(values.dateTime) });
        if (newPhoto) await addPhotoToRecord("outings", id, newPhoto).catch(console.error);
        router.back();
      }}
    />
  );
}
