import { router, useLocalSearchParams } from "expo-router";
import { Timestamp } from "@react-native-firebase/firestore";
import OutingForm from "@/components/outings/OutingForm";
import { createOuting } from "@/services/outings";


export default function NewOuting() {
  const { spotId } = useLocalSearchParams<{ spotId: string }>();

  return (
    <OutingForm
      onSubmit={async (values) => {
        await createOuting({ ...values, spotId, dateTime: Timestamp.fromDate(values.dateTime) });
        router.back();
      }}
    />
  );
}
