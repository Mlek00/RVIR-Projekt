import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Timestamp } from "@react-native-firebase/firestore";
import OutingForm from "@/components/outings/OutingForm";
import { getMyOuting, updateOuting, type OutingWithId } from "@/services/outings";
import { replaceRecordPhoto } from "@/services/storage";

export default function EditOuting() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [outing, setOuting] = useState<OutingWithId | null>(null);

  useEffect(() => {
    getMyOuting(id).then(setOuting).catch(console.error);
  }, [id]);

  if (!outing) return null;

  return (
    <OutingForm
      initial={{ ...outing, dateTime: outing.dateTime.toDate() }}
      onSubmit={async ({ newPhoto, ...values }) => {
        await updateOuting(id, { ...values, dateTime: Timestamp.fromDate(values.dateTime) });
        if (newPhoto) await replaceRecordPhoto("outings", id, newPhoto, outing.photos?.[0]);
        router.back();
      }}
    />
  );
}
