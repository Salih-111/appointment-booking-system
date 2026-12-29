import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client"
import { ErrorLink } from "@apollo/client/link/error"
import { CombinedGraphQLErrors } from "@apollo/client/errors"

const http = new HttpLink({
  uri: import.meta.env.VITE_GRAPHQL_URL,
  credentials: "include",
})

const errors = new ErrorLink(({ error, operation }) => {
  if (operation.operationName === "Login" || operation.operationName === "Me") return
  if (CombinedGraphQLErrors.is(error) &&
      error.errors.some(issue => issue.extensions?.code === "UNAUTHENTICATED")) {
    window.dispatchEvent(new Event("booking:expired"))
  }
})

const client = new ApolloClient({
  link: errors.concat(http),
  cache: new InMemoryCache(),
})

export default client