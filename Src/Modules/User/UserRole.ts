import { RoleEnum } from "../../SchemaModels/UserModel"




export const EndpintRole = {
    profile:[RoleEnum.user],
    DeletAccount:[RoleEnum.SuperAdmin,RoleEnum.Admin]
}