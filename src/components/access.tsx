"use client";
import { useState } from "react";
import { Loader } from "./motion/loader";
import { Button, ButtonLink } from "@/components/motion/button/base";

import { useSession } from "./session";
export function Access({ admin = false }: { admin?: boolean }) {
  const { member, loading, error, refresh } = useSession();
  const [retrying, setRetrying] = useState(false);
  if (loading)
    return (
      <div className="loading">
        <Loader size={20} label="접속 상태 확인 중" />
        접속 상태를 확인하고 있어요.
      </div>
    );
  return (
    <div className="access-card">
      <h1>
        {error
          ? "연결을 확인해 주세요"
          : !member
            ? "로그인이 필요합니다"
            : admin
              ? "운영진 전용 화면입니다"
              : "부원 인증을 완료해 주세요"}
      </h1>
      <p className="description">
        {error ||
          (!member
            ? "HUFS 이메일로 로그인하고 합주 시간을 예약하세요."
            : "이메일 인증과 운영진 승인을 완료한 부원만 예약할 수 있습니다.")}
      </p>
      {error ? (
        <Button
          type="button"
          disabled={retrying}
          onClick={async () => {
            setRetrying(true);
            try {
              await refresh();
            } finally {
              setRetrying(false);
            }
          }}
        >
          다시 연결
        </Button>
      ) : (
        <ButtonLink href={member ? "/membership" : "/login"}>
          {member ? "인증 상태 확인" : "로그인"}
        </ButtonLink>
      )}
    </div>
  );
}
