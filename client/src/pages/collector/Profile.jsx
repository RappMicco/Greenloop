import { AccountInfo } from "../../components/collector/AccountInfo";
import { EditProfile } from "../../components/collector/EditProfile";
import "../../components/collector/CollectorProfile.css";

export const Profile = () => {
  return (
    <div className="cpf-page">
      <AccountInfo />
      <EditProfile />
    </div>
  );
};
