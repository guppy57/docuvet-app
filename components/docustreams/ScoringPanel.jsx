import { View, Pressable } from "react-native";
import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "phosphor-react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setScoreForDocustream } from "../../api/docuvet";

export default function ScoringPanel(props) {
  const [currentScore, setCurrentScore] = useState(props.score);
  const queryClient = useQueryClient();

  const downFill = currentScore === 0 ? "fill" : "regular";
  const upFill = currentScore === 1 ? "fill" : "regular";

  const { mutateAsync } = useMutation({
    mutationFn: async (score) => {
      setCurrentScore(score);
      return await setScoreForDocustream(props.docustreamId, score);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["score", props.docustreamId]);
    },
  });

  return (
    <View style={{ flexDirection: "row", "alignItems": "center"}}>
      <Pressable 
        style={{ padding: 4 }}
        onPress={async () => await mutateAsync(0)}
      >
        <ThumbsDown weight={downFill} size={22} color={"#5B5A5B"} />
      </Pressable>
      <Pressable
        style={{ padding: 4 }}
        onPress={async () => await mutateAsync(1)}
      >
        <ThumbsUp weight={upFill} size={22} color={"#5B5A5B"} />
      </Pressable>
    </View>
  );
}