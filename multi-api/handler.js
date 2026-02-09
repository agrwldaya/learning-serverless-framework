const aws = require("aws-sdk");

const db = new aws.DynamoDB.DocumentClient({convertEmptyValues: true});


module.exports.createUser = async(event)=>{
    try {
        const {userId,name,email}  = JSON.parse(event.body||"{}");

        if(!userId|| !name || !email){
          return {
            statusCode:401,
            body:JSON.stringify({
              message:"all data required!"
            }),
          }
        }

        const params = {
          TableName:"users",
          Item:{
            userId,name,email
          }
        }

        await db.put(params).promise();

        return {
          statusCode:200,
          body:JSON.stringify({
            message:"user created successfully!",
          })
        }

    } catch (error) {
      return {
          statusCode:500,
          body:JSON.stringify({
            message:"something wrong!",
          })
        }
    }
}

module.exports.getUser = async (event) => {
  try {
    const claims = event.requestContext.authorizer.jwt.claims;
    const authUserId = claims.sub;

    const userId = event.pathParameters?.userId;

    if (!userId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "userId required!" }),
      };
    }

    // Example rule: user can only access their own data
    if (userId !== authUserId) {
      return {
        statusCode: 403,
        body: JSON.stringify({ message: "Access denied" }),
      };
    }

    const params = {
      TableName: users,
      Key: { userId },
    };

    const result = await db.get(params).promise();

    if (!result.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "User not found" }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "User fetched successfully!",
        data: result.Item,
      }),
    };
  } catch (error) {
    console.error("ERROR:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: error.message || "Internal Server Error",
      }),
    };
  }
};
