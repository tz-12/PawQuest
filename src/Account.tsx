import { openDB } from "idb";
import { useRef, useState, useEffect } from "react";
import { UserRound, X } from "lucide-react";

export type Account = { id: string; username: string; key: CryptoKey };
type Envelope = { iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer };
type Profile = {
  id: string;
  username: string;
  salt: Uint8Array<ArrayBuffer>;
  check: Envelope;
};
const encoder = new TextEncoder();

export async function encrypt(
  account: Account,
  id: string,
  value: unknown,
): Promise<Envelope> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(id) },
    account.key,
    encoder.encode(JSON.stringify(value)),
  );
  return { iv, data };
}
export async function decrypt(
  account: Account,
  id: string,
  { iv, data }: Envelope,
) {
  const bytes = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(id) },
    account.key,
    data,
  );
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function authenticate(
  username: string,
  password: string,
  register: boolean,
) {
  username = username.trim().normalize("NFKC").toLowerCase();
  if (!username || username.length > 32)
    throw Error("請輸入 1 至 32 字的帳號名稱");
  if (!crypto.subtle) throw Error("請透過 HTTPS 或 localhost 開啟網站");
  const db = await openDB("pawquest-accounts", 1, {
    upgrade(db) {
      db.createObjectStore("profiles", { keyPath: "username" });
    },
  });
  try {
    const existing: Profile | undefined = await db.get("profiles", username);
    if (register && existing) throw Error("此帳號已在本機註冊");
    const salt = existing?.salt ?? crypto.getRandomValues(new Uint8Array(16));
    const material = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
    const account = { username, key, id: existing?.id ?? crypto.randomUUID() };
    if (register) {
      const check = await encrypt(account, "login", account.id);
      await db.add("profiles", { username, id: account.id, salt, check });
    } else {
      if (
        !existing ||
        (await decrypt(account, "login", existing.check).catch(() => null)) !==
          account.id
      )
        throw Error("本機帳號或密碼錯誤");
    }
    return account;
  } finally {
    db.close();
  }
}

export function AccountMenu({
  account,
  change,
  disabled,
}: {
  account?: Account;
  change: (account?: Account) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="account-button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        aria-label={account ? "我的帳號" : "帳號登入"}
      >
        <UserRound />
        <span>{account?.username ?? "登入"}</span>
      </button>
      {open && (
        <AccountDialog
          account={account}
          change={change}
          close={() => setOpen(false)}
        />
      )}
    </>
  );
}

function AccountDialog({
  account,
  change,
  close,
}: {
  account?: Account;
  change: (account?: Account) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const heading = account
    ? "我的帳號"
    : register
      ? "註冊本機帳號"
      : "登入本機帳號";
  return (
    <dialog
      ref={dialog}
      className="account-panel"
      aria-label={heading}
      onCancel={(e) => {
        if (busy) e.preventDefault();
        else close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current && !busy) close();
      }}
    >
      <div className="pad">
        <div className="line">
          <h2>{heading}</h2>
          <button aria-label="關閉" disabled={busy} onClick={close}>
            <X />
          </button>
        </div>
        {account ? (
          <>
            <h3>
              <UserRound />
              {account.username}
            </h3>
            <p>
              登出後會回到訪客圖鑑。請在同一瀏覽器重新登入，查看這個帳號的收藏。
            </p>
            <button className="cta" onClick={() => change()}>
              登出
            </button>
          </>
        ) : (
          <>
            <p>每個帳號都有自己的圖鑑。原本的收藏保留在訪客模式。</p>
            <form
              key={String(register)}
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy) return;
                const fields = new FormData(e.currentTarget);
                const password = String(fields.get("password"));
                if (register && password !== fields.get("repeat")) {
                  setError("兩次輸入的密碼不同");
                  return;
                }
                setBusy(true);
                setError("");
                try {
                  change(
                    await authenticate(
                      String(fields.get("username")),
                      password,
                      register,
                    ),
                  );
                } catch (err) {
                  setError(
                    err instanceof Error && !(err instanceof DOMException)
                      ? err.message
                      : "無法儲存或讀取帳號，請確認瀏覽器儲存權限",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label>
                帳號名稱
                <input
                  name="username"
                  autoComplete="username"
                  required
                  maxLength={32}
                  disabled={busy}
                />
              </label>
              <label>
                密碼
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="至少 8 個字元"
                  autoComplete={register ? "new-password" : "current-password"}
                  disabled={busy}
                />
              </label>
              {register && (
                <label>
                  確認密碼
                  <input
                    name="repeat"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    disabled={busy}
                  />
                </label>
              )}
              {error && <p role="alert">{error}</p>}
              <button className="cta" disabled={busy}>
                {busy ? "處理中…" : register ? "註冊並登入" : "登入"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setRegister(!register);
                  setError("");
                }}
              >
                {register ? "已有帳號，返回登入" : "建立新帳號"}
              </button>
            </form>
          </>
        )}
        <small>
          只儲存在此瀏覽器，重新整理會登出。沒有雲端備份，忘記密碼或清除網站資料後無法找回帳號內的收藏。
        </small>
      </div>
    </dialog>
  );
}
